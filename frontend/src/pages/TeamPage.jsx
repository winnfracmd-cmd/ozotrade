import React from 'react';
import { ReferralCard } from '../components/dashboard/ReferralCard';
import { TeamList } from '../components/dashboard/TeamList';

export default function TeamPage() {
  return (
    <div data-testid="team-page" className="mx-auto max-w-[900px] space-y-5 text-white">
      <div>
        <p className="oz-eyebrow">Network</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">My Team</h1>
      </div>
      <ReferralCard />
      <TeamList />
    </div>
  );
}
