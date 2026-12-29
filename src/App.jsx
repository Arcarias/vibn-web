import AdminLayout from './layouts/AdminLayout.jsx';
import EventsCataloguePage from './pages/EventsCataloguePage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import useHashRoute from './hooks/useHashRoute.js';

function App() {
  const route = useHashRoute();
  const page =
    route.id === 'events'
      ? <EventsCataloguePage />
      : <PlaceholderPage pageName={route.label} />;

  return (
    <AdminLayout activePage={route.id}>
      {page}
    </AdminLayout>
  );
}

export default App;
