// TODO: Replace preview records with a Supabase query once the event schema and access policies are ready.
const previewEvents = [
  {
    id: 'event-draft-01',
    name: 'Midnight in bloom',
    venue: 'The Astbury, BGC',
    status: 'draft',
    statusLabel: 'Drafted',
    attendees: 0,
    revenue: null,
  },
  {
    id: 'event-live-01',
    name: 'After hours',
    venue: 'XYLO at The Palace',
    status: 'ongoing',
    statusLabel: 'Ongoing',
    attendees: 284,
    revenue: null,
  },
  {
    id: 'event-complete-01',
    name: 'VibN: Second anniversary',
    venue: 'The Island, BGC',
    status: 'completed',
    statusLabel: 'Completed',
    attendees: 612,
    revenue: 428500,
    commissionReconciliation: {
      hostManagers: 18637.5,
      commissions: 18797.5,
    },
  },
  {
    id: 'event-archived-01',
    name: 'A little louder',
    venue: 'Yes Please, Poblacion',
    status: 'archived',
    statusLabel: 'Archived',
    attendees: 438,
    revenue: 316200,
  },
];

export async function getEventCatalogue() {
  return previewEvents;
}
