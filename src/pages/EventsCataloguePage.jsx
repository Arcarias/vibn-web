import { useEffect, useRef, useState } from 'react';
import '../styles/event-catalogue.css';
import EventCard from '../components/events/EventCard.jsx';
import EventDetailsDialog from '../components/events/EventDetailsDialog.jsx';

const filters = ['All events', 'Drafted', 'Published', 'Ongoing', 'Completed', 'Archived'];
const filterStatuses = {
  Drafted: 'draft',
  Published: 'published',
  Ongoing: 'ongoing',
  Completed: 'completed',
  Archived: 'archived',
};

function EventsCataloguePage({ events, isLoading, loadError }) {
  const [activeFilter, setActiveFilter] = useState('All events');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const filterRowRef = useRef(null);
  const catalogueRef = useRef(null);
  const visibleEvents =
    activeFilter === 'All events'
      ? events
      : events.filter((event) => event.status === filterStatuses[activeFilter]);

  function handleEventSelect(event) {
    if (event.status === 'draft') {
      // TODO: Fetch this draft from Supabase and hydrate the creation form before editing.
      window.location.hash = '#event-create';
      return;
    }

    setSelectedEvent(event);
  }

  useEffect(() => {
    const filterRow = filterRowRef.current;
    if (!filterRow) return undefined;

    function handleWheel(event) {
      if (
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaY === 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      const maxScroll = filterRow.scrollWidth - filterRow.clientWidth;
      if (maxScroll <= 0) return;

      event.preventDefault();
      const nextScroll = Math.max(
        0,
        Math.min(maxScroll, filterRow.scrollLeft + event.deltaY),
      );
      filterRow.scrollLeft = nextScroll;
    }

    filterRow.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      filterRow.removeEventListener('wheel', handleWheel);
    };
  }, []);

  useEffect(() => {
    const track = catalogueRef.current;
    if (isLoading || loadError || !track) return undefined;

    function handleWheel(event) {
      if (
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaY === 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }

      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return;

      event.preventDefault();

      const trackRect = track.getBoundingClientRect();
      const scrollPadding = Number.parseFloat(
        window.getComputedStyle(track).scrollPaddingLeft,
      ) || 0;
      const snapPoints = Array.from(track.querySelectorAll('.event-card'))
        .map((card) => {
          const cardLeft =
            track.scrollLeft +
            card.getBoundingClientRect().left -
            trackRect.left -
            track.clientLeft -
            scrollPadding;
          return Math.round(Math.max(0, Math.min(maxScroll, cardLeft)));
        })
        .filter((point, index, points) => points.indexOf(point) === index)
        .sort((left, right) => left - right);
      const nextScroll = event.deltaY > 0
        ? snapPoints.find((point) => point > track.scrollLeft + 1)
        : [...snapPoints].reverse().find((point) => point < track.scrollLeft - 1);

      if (nextScroll == null) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        track.scrollLeft = nextScroll;
      } else {
        track.scrollTo({ left: nextScroll, behavior: 'smooth' });
      }
    }

    track.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      track.removeEventListener('wheel', handleWheel);
    };
  }, [isLoading, loadError, visibleEvents.length]);

  return (
    <div className="content-wrap">
      <section className="page-heading" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">Manage your events</p>
          <h1 id="page-title">Events catalogue</h1>
          <p className="page-description">
            A clear view of every VibN night, from first draft to archive.
          </p>
        </div>
        <a className="primary-button" href="#event-create">
          <span aria-hidden="true">+</span>
          New Event
        </a>
      </section>

      <section className="catalogue-section" aria-labelledby="catalogue-title">
        <div className="section-heading">
          <div>
            <div className="section-title-row">
              <h2 id="catalogue-title">Your events</h2>
              <span className="section-count">{events.length}</span>
            </div>
            <p>Browse event details and live attendance at a glance.</p>
          </div>
        </div>

        <div
          className="filter-row"
          ref={filterRowRef}
          role="group"
          aria-label="Filter events by status"
          tabIndex={0}
        >
          {filters.map((filter) => (
            <button
              className={`filter-chip${activeFilter === filter ? ' filter-chip--active' : ''}`}
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === 'Ongoing' && <span className="filter-live-dot" />}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="event-track event-track--loading" aria-label="Loading events">
            {[0, 1, 2, 3].map((item) => (
              <div className="event-skeleton" key={item} />
            ))}
          </div>
        ) : loadError ? (
          <div className="catalogue-message catalogue-message--error" role="alert">
            <span>{loadError}</span>
            {/* TODO: Retry the Supabase catalogue query directly instead of reloading the page. */}
            <button type="button" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        ) : visibleEvents.length ? (
          <div
            className="event-track"
            ref={catalogueRef}
            tabIndex={0}
            aria-label="Scrollable event cards"
          >
            {visibleEvents.map((event) => (
              <EventCard
                event={event}
                key={event.id}
                onSelect={handleEventSelect}
              />
            ))}
          </div>
        ) : (
          <div className="catalogue-message">
            <span>No events in this status yet.</span>
          </div>
        )}

        {/* TODO: Replace preview attendee counts with live Supabase data when the event schema is ready. */}
        <div className="catalogue-footnote">
          <span className="footnote-live-dot" />
          <span>Live attendee counts will connect when the Supabase data contract is ready.</span>
          <span className="footnote-divider" />
          <span>Scroll to explore all events</span>
        </div>
      </section>

      {/* TODO: Load attendee and financial summaries from Supabase when their schema is ready. */}
      <section className="dashboard-note" aria-label="Dashboard preview">
        <div className="note-icon" aria-hidden="true">↗</div>
        <div>
          <strong>Built for event night and beyond.</strong>
          <p>
            Attendee totals and financial summaries will connect to your Supabase data when the event schema is ready.
          </p>
        </div>
      </section>

      <footer className="main-footer">
        <span>VIBN ADMIN</span>
        <span>Events, made more manageable.</span>
      </footer>
      {selectedEvent && (
        <EventDetailsDialog
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
}

export default EventsCataloguePage;
