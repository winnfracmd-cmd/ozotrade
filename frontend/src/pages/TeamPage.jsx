import React from 'react';
import { ReferralCard } from '../components/dashboard/ReferralCard';
import { TeamList } from '../components/dashboard/TeamList';

export default function TeamPage() {
  return (
    <div data-testid="team-page" className="mx-auto max-w-[900px] space-y-5 p-4 md:p-8">
      <h1 className="text-2xl font-bold">My Team</h1>
      <ReferralCard />
      <TeamList />
    </div>
  );
}
