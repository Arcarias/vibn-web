import { useEffect } from 'react';
import AdminApp from './AdminApp.jsx';
import LandingPage from './landing/LandingPage.jsx';

function App() {
  const basePath = new URL(import.meta.env.BASE_URL, window.location.origin)
    .pathname.replace(/\/+$/, '');
  const currentPath = window.location.pathname.replace(/\/+$/, '');
  const isAdmin =
    new URLSearchParams(window.location.search).has('admin') ||
    currentPath === `${basePath}/admin`;

  useEffect(() => {
    document.title = isAdmin
      ? 'Events catalogue · VIBN Admin'
      : 'VibN Manila — Nightlife Events & Marketing';
  }, [isAdmin]);

  return isAdmin ? <AdminApp /> : <LandingPage />;
}

export default App;
