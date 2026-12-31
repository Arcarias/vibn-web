import { useEffect, useState } from 'react';
import {
  getEventCatalogue,
  withEventLifecycleStatus,
} from '../services/eventCatalogue.js';

function useEventCatalogue() {
  const [events, setEvents] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusClock, setStatusClock] = useState(() => Date.now());

  useEffect(() => {
    let isActive = true;

    getEventCatalogue()
      .then((catalogue) => {
        if (isActive) setEvents(catalogue);
      })
      .catch(() => {
        if (isActive) setLoadError('Events could not be loaded. Please try again.');
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const nextTransition = events
      .filter((event) => ['published', 'ongoing', 'completed'].includes(event.status))
      .flatMap((event) => [
        Date.parse(event.bookingStartsAt),
        Date.parse(event.startAt),
        Date.parse(event.endAt),
      ])
      .filter((time) => Number.isFinite(time) && time > statusClock)
      .sort((left, right) => left - right)[0];

    if (nextTransition == null) return undefined;

    const timeoutId = window.setTimeout(
      () => setStatusClock(Date.now()),
      Math.min(nextTransition - statusClock, 2_147_483_647),
    );
    return () => window.clearTimeout(timeoutId);
  }, [events, statusClock]);

  const currentEvents = events.map((event) =>
    withEventLifecycleStatus(event, statusClock),
  );

  return { events: currentEvents, isLoading, loadError };
}

export default useEventCatalogue;
