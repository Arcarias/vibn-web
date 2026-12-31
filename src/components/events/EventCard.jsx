function PeopleIcon() {
  return (
    <svg
      aria-hidden="true"
      className="people-icon"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M16 20v-1.6a3.4 3.4 0 0 0-3.4-3.4H6.4A3.4 3.4 0 0 0 3 18.4V20m6.5-9a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm11.5 9v-1.6a3.4 3.4 0 0 0-2.6-3.3m-2.3-11a3.5 3.5 0 0 1 0 6.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function EventCard({ event, onSelect }) {
  const isFinanciallyClosed =
    event.status === 'completed' || event.status === 'archived';

  return (
    <button
      className={`event-card event-card--${event.status}`}
      type="button"
      aria-label={event.status === 'draft'
        ? `Open event creation page for ${event.name} draft`
        : `View ${event.name} event details`}
      onClick={() => onSelect(event)}
    >
      <div className="event-card__topline">
        <span className={`event-status event-status--${event.status}`}>
          {event.status === 'ongoing' && <span className="live-dot" />}
          {event.statusLabel}
        </span>
        {event.status === 'ongoing' && (
          <span className="event-live-label">Live</span>
        )}
      </div>

      <div className="event-card__main">
        <h3 className="event-name">{event.name}</h3>
        <p className="event-venue">{event.venue}</p>
      </div>

      <div className="event-card__footer">
        <div className="event-attendees" aria-label={`${event.attendees} attendees`}>
          <PeopleIcon />
          <span>{event.attendees.toLocaleString()}</span>
          <span className="event-attendees__label">attendees</span>
        </div>
        {isFinanciallyClosed ? (
          <div className="event-revenue">
            <span className="event-revenue__label">Revenue</span>
            <span className="event-revenue__amount">
              ₱{event.revenue.toLocaleString()}
            </span>
          </div>
        ) : (
          <span className="event-card__placeholder" aria-hidden="true">
            ₱—
          </span>
        )}
      </div>
      <span className="event-card__action">
        <span aria-hidden="true">↗</span>
      </span>
    </button>
  );
}

export default EventCard;
