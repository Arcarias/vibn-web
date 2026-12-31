import routes from '../../routes.js';

const workspaceRoutes = routes.filter((route) => route.section === 'workspace');
const monitoringRoutes = routes.filter((route) => route.section === 'monitoring');

function Sidebar({ activePage, isLiveMonitoringActive, isCollapsed, onNavigate, onToggle }) {
  return (
    <aside
      className={`sidebar${isCollapsed ? ' sidebar--collapsed' : ''}`}
      aria-label="Main navigation"
    >
      <div className="sidebar__brand">
        <a
          className="wordmark"
          href="#events"
          aria-label="VIBN dashboard"
          onClick={onNavigate}
        >
          <span className="wordmark__name">VIBN</span>
          <span className="wordmark__suffix">
            <span className="wordmark__period">.</span>MNL
          </span>
        </a>
      </div>

      <p className="nav-heading">Workspace</p>
      <nav className="nav-list" aria-label="Workspace">
        {workspaceRoutes.map((route) => (
          <a
            className={`nav-item${activePage === route.id ? ' nav-item--active' : ''}`}
            href={`#${route.id}`}
            aria-current={activePage === route.id ? 'page' : undefined}
            title={route.label}
            key={route.id}
            onClick={onNavigate}
          >
            <span className={`nav-icon nav-icon--${route.icon}`} aria-hidden="true" />
            {route.label}
            {route.id === 'events' && <span className="nav-item__count">4</span>}
          </a>
        ))}
      </nav>

      <p className="nav-heading nav-heading--spaced">
        Live Monitoring
        <span
          className={`nav-heading__status-dot${isLiveMonitoringActive ? ' nav-heading__status-dot--active' : ''}`}
          role="img"
          aria-label={`Live monitoring ${isLiveMonitoringActive ? 'active' : 'inactive'}`}
        />
      </p>
      <p className="nav-group-note">Requires a published event</p>
      <nav className="nav-list" aria-label="Live Monitoring">
        {monitoringRoutes.map((route) => (
          <a
            className={`nav-item${activePage === route.id ? ' nav-item--active' : ''}${isLiveMonitoringActive ? '' : ' nav-item--disabled'}`}
            href={isLiveMonitoringActive ? `#${route.id}` : undefined}
            aria-current={activePage === route.id ? 'page' : undefined}
            aria-disabled={!isLiveMonitoringActive}
            tabIndex={isLiveMonitoringActive ? undefined : -1}
            title={route.label}
            key={route.id}
            onClick={(event) => {
              if (!isLiveMonitoringActive) {
                event.preventDefault();
                return;
              }
              onNavigate();
            }}
          >
            <span className={`nav-icon nav-icon--${route.icon}`} aria-hidden="true" />
            {route.label}
          </a>
        ))}
      </nav>

      <div className="sidebar__bottom">
        <div className="admin-profile">
          <span className="admin-avatar" aria-hidden="true">V</span>
          <span>
            <strong>VibN Admin</strong>
            <small>Administrator</small>
          </span>
          <span className="profile-menu" aria-hidden="true">···</span>
        </div>
      </div>
      <button
        className="sidebar-toggle"
        type="button"
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!isCollapsed}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onToggle}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <path
            d={isCollapsed ? 'm9 5 7 7-7 7' : 'm15 5-7 7 7 7'}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </button>
    </aside>
  );
}

export default Sidebar;
