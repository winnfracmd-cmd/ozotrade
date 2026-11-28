import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Users, ArrowRight, Loader2 } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—");

const Row = ({ m, i }) => (
  <li data-testid={`team-member-${i}`} className="flex items-center gap-3 border-b border-[#243244] py-3 last:border-0">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#00A8FF]/[0.12] text-sm font-extrabold text-[#00A8FF]">{m.name.charAt(0).toUpperCase()}</span>
    <div className="min-w-0 flex-1">
      <p className="truncate text-[15px] font-bold text-white">{m.name}</p>
      <p className="text-[13px] text-[#9AA7B7]">{m.member_id}</p>
    </div>
    <div className="text-right">
      <p className="text-[12px] uppercase tracking-wider text-[#9AA7B7]">Joined</p>
      <p className="text-[13px] font-semibold text-white">{fmt(m.joined_at)}</p>
    </div>
  </li>
);

export const TeamList = ({ limit }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${API}/team`, { withCredentials: true })
      .then((r) => setData(r.data))
      .catch(() => setError("Could not load your team. Please refresh."));
  }, []);

  const members = data ? (limit ? data.members.slice(0, limit) : data.members) : [];
  return (
    <section data-testid="team-list" className="rounded-[20px] border border-[#243244] bg-[#141E2B] p-5 text-white md:p-6" style={{ fontFamily: "Manrope, Inter, sans-serif" }}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Users className="h-5 w-5 text-[#00D68F]" />
          <h2 className="text-lg font-extrabold">My Team</h2>
          {data && <span data-testid="team-count" className="rounded-full bg-[#00D68F]/[0.12] px-2.5 py-0.5 text-[13px] font-bold text-[#00D68F]">{data.count}</span>}
        </div>
        {limit && data?.count > limit && (
          <Link to="/team" data-testid="team-view-all" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-[#00D68F]">View all <ArrowRight className="h-4 w-4" /></Link>
        )}
      </div>
      {!data && !error && <p className="mt-4 flex items-center gap-2 text-sm text-[#9AA7B7]"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {error && <p data-testid="team-error" className="mt-4 text-sm text-[#FF8FA3]">{error}</p>}
      {data && data.count === 0 && (
        <p data-testid="team-empty" className="mt-4 text-[15px] text-[#9AA7B7]">No one has joined with your Sponsor ID yet. Share your referral link to build your team.</p>
      )}
      {members.length > 0 && <ul className="mt-3">{members.map((m, i) => <Row key={m.member_id} m={m} i={i} />)}</ul>}
    </section>
  );
};
