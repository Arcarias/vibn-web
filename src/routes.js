const routes = [
  { id: 'events', label: 'Events', section: 'workspace', icon: 'calendar' },
  { id: 'event-create', label: 'Create Event', section: 'utility', icon: 'calendar' },
  { id: 'finance', label: 'Finance', section: 'workspace', icon: 'finance' },
  { id: 'overview', label: 'Overview', section: 'monitoring', icon: 'spark' },
  { id: 'tables', label: 'Tables', section: 'monitoring', icon: 'table' },
  { id: 'managers', label: 'Managers', section: 'monitoring', icon: 'spark' },
  { id: 'hosts', label: 'Hosts', section: 'monitoring', icon: 'people' },
  { id: 'guests', label: 'Guests', section: 'monitoring', icon: 'people' },
  { id: 'walk-ins', label: 'Walk-Ins', section: 'monitoring', icon: 'live' },
];

export function getRouteFromHash(hash = window.location.hash) {
  const routeId = hash.replace(/^#/, '').toLowerCase();
  return routes.find((route) => route.id === routeId) ?? routes[0];
}

export default routes;
