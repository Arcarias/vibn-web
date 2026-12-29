function TopBar() {
  return (
    <header className="topbar">
      <div className="topbar__actions">
        <span className="preview-label">
          <span className="preview-label__dot" />
          Preview data
        </span>
        <button
          className="icon-button notification-button"
          type="button"
          aria-label="Notifications"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Zm-8 12h4"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.6"
            />
          </svg>
          <span className="notification-dot" />
        </button>
      </div>
    </header>
  );
}

export default TopBar;
