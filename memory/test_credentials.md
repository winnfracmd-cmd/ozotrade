# Test Credentials for OZO TRADE

## Admin Account
- **Email**: admin@ozotrade.com
- **Password**: (Set in backend/.env ADMIN_PASSWORD)
- **Role**: admin
- **Member ID (root Sponsor ID for registrations)**: OZO10001

## Auth Endpoints
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh
- POST /api/auth/forgot-password
- POST /api/auth/reset-password

## Security Note
- Passwords are NEVER written to this file
- Check backend/.env for actual credentials (keep secure!)
