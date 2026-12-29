import { useEffect, useRef } from 'react';

function formatCurrency(value) {
  return value == null
    ? 'Not available'
    : `₱${value.toLocaleString('en-PH')}`;
}

function formatCount(value) {
  return value == null ? 'Not available' : value.toLocaleString('en-PH');
}

function EventDetailsDialog({ event, onClose }) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const glanceMetrics = [
    { label: 'Total Attendees', value: formatCount(event.totalAttendees ?? event.attendees) },
    { label: 'Tables', value: formatCount(event.tables) },
    { label: 'Managers', value: formatCount(event.managers) },
    { label: 'Hosts', value: formatCount(event.hosts) },
    { label: 'Guests', value: formatCount(event.guests) },
    { label: 'Walk-Ins', value: formatCount(event.walkIns) },
  ];
  const financeMetrics = [
    { label: 'Revenue', value: formatCurrency(event.revenue) },
    {
      label: 'Commissions',
      value: event.commissionReconciliation
        ? 'Needs review'
        : formatCurrency(event.commissions),
    },
    { label: 'Profit', value: formatCurrency(event.profit) },
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus();
  }, []);

  function handleClose() {
    dialogRef.current?.close();
  }

  function handleDialogClose() {
    onClose();
  }

  return (
    <dialog
      className="event-dialog"
      ref={dialogRef}
      aria-labelledby="event-dialog-title"
      onClose={handleDialogClose}
      onCancel={(cancelEvent) => {
        cancelEvent.preventDefault();
        handleClose();
      }}
      onKeyDown={(keyEvent) => {
        if (keyEvent.key === 'Escape') {
          keyEvent.preventDefault();
          handleClose();
        }
      }}
      onClick={(clickEvent) => {
        if (clickEvent.target === dialogRef.current) handleClose();
      }}
    >
      <div className="event-dialog__content">
        <header className="event-dialog__header">
          <div>
            <p className="eyebrow">Event overview</p>
            <h2 id="event-dialog-title">{event.name}</h2>
            <p className="event-dialog__venue">{event.venue}</p>
          </div>
          <button
            className="event-dialog__close"
            type="button"
            aria-label="Close event details"
            ref={closeButtonRef}
            onClick={handleClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="event-dialog__body">
          <section aria-labelledby="event-dialog-summary-title">
            <div className="event-dialog__section-heading">
              <h3 id="event-dialog-summary-title">At a glance</h3>
              <span className={`event-status event-status--${event.status}`}>
                {event.statusLabel}
              </span>
            </div>
            <div className="event-dialog__metrics">
              {glanceMetrics.map((metric) => (
                <div className="event-dialog__metric" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="event-dialog__finance" aria-labelledby="event-dialog-finance-title">
            <div className="event-dialog__section-heading">
              <h3 id="event-dialog-finance-title">Finance</h3>
            </div>
            <div className="event-dialog__finance-metrics">
              {financeMetrics.map((metric) => (
                <div className="event-dialog__metric" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
            {event.commissionReconciliation && (
              <aside className="event-dialog__notice" aria-label="Commission reconciliation notice">
                <strong>Commission totals need reconciliation</strong>
                <p>
                  Legacy sheets report {formatCurrency(event.commissionReconciliation.hostManagers)}
                  {' '}and {formatCurrency(event.commissionReconciliation.commissions)}.
                  Verify the source records before confirming payouts.
                </p>
              </aside>
            )}
          </section>
        </div>
      </div>
    </dialog>
  );
}

export default EventDetailsDialog;
