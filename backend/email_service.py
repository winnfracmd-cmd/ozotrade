import os
import re
import ipaddress
import logging
import httpx
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlparse
from fastapi import HTTPException

logger = logging.getLogger(__name__)

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ.get("EMERGENT_EMAIL_KEY")
EMAIL_FROM_NAME = os.environ.get("EMAIL_FROM_NAME", "OZO")
EMAIL_REPLY_TO = os.environ.get("EMAIL_REPLY_TO")
FRONTEND_URL = os.environ.get("FRONTEND_URL", "").rstrip("/")

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan(); scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} ≠ real link host {real!r} (G3)")


async def send_email(*, to: str, subject: str, html: str) -> str | None:
    if not EMAIL_KEY or not FRONTEND_URL:
        logger.warning("Email delivery is disabled: configure EMERGENT_EMAIL_KEY and FRONTEND_URL")
        raise HTTPException(status_code=503, detail="Email is not configured")

    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": EMAIL_FROM_NAME}
    if EMAIL_REPLY_TO:
        payload["contact_email"] = EMAIL_REPLY_TO
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(f"{EMAIL_BASE_URL}/api/v1/email/send",
                                     headers={"X-Email-Key": EMAIL_KEY}, json=payload)
        resp.raise_for_status()
        return resp.json().get("id")
    except httpx.HTTPStatusError as e:
        try:
            code = e.response.json().get("code", "")
        except ValueError:
            code = ""
        if code in ("insufficient_credits", "integration_disabled", "daily_limit_reached"):
            logger.warning(f"Email paused: {code} ({e.response.status_code}): {e.response.json().get('message', '')}")
            raise HTTPException(status_code=503, detail="Email is temporarily unavailable")
        logger.error(f"Email send failed: {e.response.status_code} {e.response.text}")
        raise HTTPException(status_code=502, detail="Failed to send email")
    except Exception as e:
        logger.error(f"Email send error: {e}")
        raise HTTPException(status_code=500, detail="Failed to send email")


def _layout(title: str, inner: str) -> str:
    brand = escape(EMAIL_FROM_NAME)
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#080B12;padding:32px 0">'
        '<tr><td align="center">'
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#141E2B;border:1px solid #243244;border-radius:16px">'
        '<tr><td style="padding:32px;font-family:Arial,Helvetica,sans-serif;color:#FFFFFF">'
        f'<p style="margin:0 0 24px;font-size:24px;font-weight:800;letter-spacing:-0.5px">OZ<span style="color:#00D68F">O</span></p>'
        f'<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">{escape(title)}</h1>'
        f'{inner}'
        f'<p style="margin:32px 0 0;font-size:12px;line-height:1.6;color:#9AA7B7">Sent by {brand}. We never ask for your password or payment details by email. '
        'If you did not request this, you can safely ignore this email.</p>'
        '</td></tr></table></td></tr></table>'
    )


def _button(href: str, label: str) -> str:
    return (f'<a href="{escape(href)}" style="display:inline-block;background:#00D68F;color:#04150E;'
            f'font-weight:700;font-size:16px;text-decoration:none;padding:14px 28px;border-radius:12px">{escape(label)}</a>')


async def send_reset_email(*, to: str, name: str, member_id: str | None, token: str) -> None:
    link = f"{FRONTEND_URL}/reset-password?token={token}"
    who = f" ({escape(member_id)})" if member_id else ""
    inner = (
        f'<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#C9D3DF">Hi {escape(name)}{who}, we received a request to reset your OZO password. '
        'This link expires in 1 hour and can be used once.</p>'
        f'<p style="margin:24px 0">{_button(link, "Reset Password")}</p>'
    )
    await send_email(to=to, subject=f"Reset your {EMAIL_FROM_NAME} password", html=_layout("Reset your password", inner))


async def send_user_id_email(*, to: str, name: str, member_id: str) -> None:
    inner = (
        f'<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#C9D3DF">Hi {escape(name)}, here is the User ID for your OZO account. Use it with your password to log in.</p>'
        f'<p style="margin:16px 0;padding:16px;background:#101722;border:1px solid #243244;border-radius:12px;font-size:22px;font-weight:800;letter-spacing:1px;color:#00D68F">{escape(member_id)}</p>'
        f'<p style="margin:24px 0">{_button(f"{FRONTEND_URL}/signin", "Go to Login")}</p>'
    )
    await send_email(to=to, subject=f"Your {EMAIL_FROM_NAME} User ID", html=_layout("Your User ID", inner))
