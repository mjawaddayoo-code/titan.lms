import React from 'react';
import { Construction } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

// Used only for routes belonging to slices that haven't been built yet
// (see PROGRESS.md). Keeps navigation and routing fully wired now so later
// slices only need to swap this out for the real page - no route-tree
// changes required. Never shows placeholder/mock data, only an honest
// "not built yet" state.
export default function ComingSoon({ title }) {
  return (
    <div>
      <SectionHeader title={title} subtitle="This section is scheduled for a later build slice." />
      <Card>
        <EmptyState icon={Construction} title="Not built yet" subtitle="This part of Titan LMS hasn't been implemented in this session yet." />
      </Card>
    </div>
  );
}
