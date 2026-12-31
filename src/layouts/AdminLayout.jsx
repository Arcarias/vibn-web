import { useEffect, useState } from 'react';
import Sidebar from '../components/navigation/Sidebar.jsx';
import TopBar from '../components/navigation/TopBar.jsx';
import '../styles/layout.css';

function AdminLayout({ activePage, isLiveMonitoringActive, children }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches,
  );

  useEffect(() => {
    const mobileBreakpoint = window.matchMedia('(max-width: 767px)');
    const syncSidebarWithViewport = (event) => {
      setIsSidebarCollapsed(event.matches);
    };

    mobileBreakpoint.addEventListener('change', syncSidebarWithViewport);
    return () => {
      mobileBreakpoint.removeEventListener('change', syncSidebarWithViewport);
    };
  }, []);

  function handleNavigation() {
    if (window.matchMedia('(max-width: 767px)').matches) {
      setIsSidebarCollapsed(true);
    }
  }

  return (
    <div className="dashboard">
      <Sidebar
        activePage={activePage}
        isLiveMonitoringActive={isLiveMonitoringActive}
        isCollapsed={isSidebarCollapsed}
        onNavigate={handleNavigation}
        onToggle={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
      />

      {!isSidebarCollapsed && (
        <button
          className="sidebar-scrim"
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsSidebarCollapsed(true)}
        />
      )}

      <main
        className={`main-content${isSidebarCollapsed ? ' main-content--sidebar-collapsed' : ''}`}
        id={activePage}
      >
        <TopBar />
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;
