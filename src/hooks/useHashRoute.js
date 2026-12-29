import { useEffect, useState } from 'react';
import { getRouteFromHash } from '../routes.js';

function useHashRoute() {
  const [route, setRoute] = useState(getRouteFromHash);

  useEffect(() => {
    function syncRouteWithHash() {
      setRoute(getRouteFromHash());
    }

    window.addEventListener('hashchange', syncRouteWithHash);
    return () => {
      window.removeEventListener('hashchange', syncRouteWithHash);
    };
  }, []);

  return route;
}

export default useHashRoute;
