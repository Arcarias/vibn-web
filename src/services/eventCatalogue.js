// TODO: Replace preview records with a Supabase query once the event schema and access policies are ready.
const eventStatusLabels = {
  draft: 'Drafted',
  published: 'Published',
  ongoing: 'Ongoing',
  completed: 'Completed',
  archived: 'Archived',
};

const dateManagedStatuses = new Set(['published', 'ongoing', 'completed']);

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

export function withEventLifecycleStatus(event, now = Date.now()) {
  if (!dateManagedStatuses.has(event.status)) {
    return { ...event, isLiveMonitoringActive: false };
  }

  const bookingStartsAt = Date.parse(event.bookingStartsAt);
  const startAt = Date.parse(event.startAt);
  const endAt = Date.parse(event.endAt);
  if (
    !Number.isFinite(bookingStartsAt) ||
    !Number.isFinite(startAt) ||
    !Number.isFinite(endAt) ||
    bookingStartsAt > startAt ||
    endAt <= startAt
  ) {
    return {
      ...event,
      isLiveMonitoringActive: event.status === 'ongoing',
    };
  }

  const currentTime = now instanceof Date ? now.getTime() : now;
  if (!Number.isFinite(currentTime)) return event;

  const status = currentTime < bookingStartsAt
    ? 'draft'
    : currentTime < startAt
    ? 'published'
    : currentTime < endAt
    ? 'ongoing'
    : 'completed';

  return {
    ...event,
    status,
    statusLabel: eventStatusLabels[status],
    isLiveMonitoringActive:
      currentTime >= bookingStartsAt && currentTime < endAt,
  };
}
