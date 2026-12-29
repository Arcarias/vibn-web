import { useEffect, useState } from 'react';
import { getEventCatalogue } from '../services/eventCatalogue.js';

function useEventCatalogue() {
  const [events, setEvents] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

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

  return { events, isLoading, loadError };
}

export default useEventCatalogue;
