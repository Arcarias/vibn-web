import AdminLayout from './layouts/AdminLayout.jsx';
import EventCreationPage from './pages/EventCreationPage.jsx';
import EventsCataloguePage from './pages/EventsCataloguePage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import useEventCatalogue from './hooks/useEventCatalogue.js';
import useHashRoute from './hooks/useHashRoute.js';

function App() {
  const route = useHashRoute();
  const { events, isLoading, loadError } = useEventCatalogue();
  const isLiveMonitoringActive =
    !isLoading &&
    !loadError &&
    events.some((event) => event.isLiveMonitoringActive);
  const page =
    route.id === 'events'
      ? <EventsCataloguePage
          events={events}
          isLoading={isLoading}
          loadError={loadError}
        />
      : route.id === 'event-create'
      ? <EventCreationPage />
      : <PlaceholderPage pageName={route.label} />;

  return (
    <AdminLayout
      activePage={route.id}
      isLiveMonitoringActive={isLiveMonitoringActive}
    >
      {page}
    </AdminLayout>
  );
}

export default App;
