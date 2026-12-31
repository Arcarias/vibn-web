import { useRef, useState } from 'react';
import '../styles/event-form.css';
import DateTimePicker from '../components/forms/DateTimePicker.jsx';

const ticketTypes = ['Pre-Sell', 'Early Bird', 'Regular', 'Walk-In'];
const tableBookingRoles = ['Managers', 'Hosts', 'Guests'];

const initialForm = {
  eventName: '',
  eventVenue: '',
  eventLocationUrl: '',
  eventLocation: '',
  tableCount: '',
  minPax: '',
  maxPax: '',
  consumables: '',
  tableBookingAccessRoles: [...tableBookingRoles],
  bookingStartsAt: '',
  startAt: '',
  endAt: '',
};

function isGoogleMapsUrl(value) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const isGoogleHost =
      /^([a-z0-9-]+\.)*google\.[a-z.]+$/.test(hostname) ||
      /^([a-z0-9-]+\.)*googlemaps\.[a-z.]+$/.test(hostname);
    return (
      url.protocol === 'https:' &&
      (
        hostname === 'maps.app.goo.gl' ||
        hostname === 'goo.gl' ||
        isGoogleHost
      )
    );
  } catch {
    return false;
  }
}

function deriveLocationFromGoogleMapsUrl(value) {
  try {
    const url = new URL(value);
    for (const key of ['q', 'query', 'destination', 'place']) {
      const location = url.searchParams.get(key)?.trim();
      if (location) return location.replace(/\+/g, ' ');
    }

    const placeMatch = url.pathname.match(/\/maps\/(?:place|search)\/([^/]+)/);
    if (placeMatch?.[1]) {
      return decodeURIComponent(placeMatch[1])
        .replace(/\+/g, ' ')
        .replace(/,+/g, ', ')
        .replace(/,\s*,+/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    const coordinatesMatch =
      url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ||
      url.pathname.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (coordinatesMatch) {
      return `${coordinatesMatch[1]}, ${coordinatesMatch[2]}`;
    }
  } catch {
    return '';
  }
  return '';
}

const initialTicketOptions = Object.fromEntries(
  ticketTypes.map((ticketType) => [
    ticketType,
    { price: '', saleStart: '', saleEnd: '' },
  ]),
);

const initialTableTiers = [
  {
    id: 1,
    name: 'Standard',
    bottleOptions: [
      { id: 1, name: '', quantity: '' },
    ],
    mixerOptions: [
      { id: 1, name: '', quantity: '' },
    ],
  },
];

function EventCreationPage() {
  const [form, setForm] = useState(initialForm);
  const [ticketOptions, setTicketOptions] = useState(initialTicketOptions);
  const [tableTiers, setTableTiers] = useState(initialTableTiers);
  const [feedback, setFeedback] = useState('');
  const [isLocationManuallyEdited, setIsLocationManuallyEdited] = useState(false);
  const formRef = useRef(null);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function toggleTableBookingRole(role) {
    setForm((current) => {
      const hasRole = current.tableBookingAccessRoles.includes(role);
      return {
        ...current,
        tableBookingAccessRoles: hasRole
          ? current.tableBookingAccessRoles.filter((currentRole) => currentRole !== role)
          : [...current.tableBookingAccessRoles, role],
      };
    });
  }

  function updateLocationUrl(value) {
    const derivedLocation = deriveLocationFromGoogleMapsUrl(value);
    setForm((current) => ({
      ...current,
      eventLocationUrl: value,
      eventLocation: isLocationManuallyEdited
        ? current.eventLocation
        : derivedLocation,
    }));
  }

  function updateLocation(value) {
    setIsLocationManuallyEdited(true);
    setForm((current) => ({ ...current, eventLocation: value }));
  }

  function updateTicketOption(ticketType, field, value) {
    setTicketOptions((current) => ({
      ...current,
      [ticketType]: {
        ...current[ticketType],
        [field]: value,
      },
    }));
  }

  function updateTableTier(id, field, value) {
    setTableTiers((current) =>
      current.map((tier) => (tier.id === id ? { ...tier, [field]: value } : tier)),
    );
  }

  function addInclusionOption(tierId, field) {
    setTableTiers((current) =>
      current.map((tier) =>
        tier.id === tierId
          ? {
              ...tier,
              [field]: [
                ...tier[field],
                { id: Date.now(), name: '', quantity: '' },
              ],
            }
          : tier,
      ),
    );
  }

  function updateInclusionOption(tierId, field, optionId, optionField, value) {
    setTableTiers((current) =>
      current.map((tier) =>
        tier.id === tierId
          ? {
              ...tier,
              [field]: tier[field].map((option) =>
                option.id === optionId ? { ...option, [optionField]: value } : option,
              ),
            }
          : tier,
      ),
    );
  }

  function removeInclusionOption(tierId, field, optionId) {
    setTableTiers((current) =>
      current.map((tier) =>
        tier.id === tierId
          ? {
              ...tier,
              [field]: tier[field].filter((option) => option.id !== optionId),
            }
          : tier,
      ),
    );
  }

  function addTableTier() {
    setTableTiers((current) => [
      ...current,
      {
        id: Date.now(),
        name: `Tier ${current.length + 1}`,
        maxPax: '',
        consumables: '',
        bottleOptions: [
          { id: Date.now() + 1, name: '', quantity: '' },
        ],
        mixerOptions: [
          { id: Date.now() + 2, name: '', quantity: '' },
        ],
      },
    ]);
  }

  function removeTableTier(id) {
    setTableTiers((current) => current.filter((tier) => tier.id !== id));
  }

  function handleSave(event) {
    event.preventDefault();
    if (!formRef.current.reportValidity()) return;
    const action = event.nativeEvent.submitter?.value ?? 'draft';

    if (!isGoogleMapsUrl(form.eventLocationUrl)) {
      setFeedback('Enter a valid Google Maps link.');
      return;
    }

    if (!form.eventLocation.trim()) {
      setFeedback('Enter an event location.');
      return;
    }

    if (!form.bookingStartsAt || !form.startAt || !form.endAt) {
      setFeedback('Select the booking start, event start, and event end date and time.');
      return;
    }

    const missingTicketWindow = ticketTypes.find(
      (ticketType) =>
        ticketType !== 'Walk-In' &&
        (!ticketOptions[ticketType].saleStart || !ticketOptions[ticketType].saleEnd),
    );
    if (missingTicketWindow) {
      setFeedback(`Select a sale start and end for ${missingTicketWindow}.`);
      return;
    }

    if (
      form.minPax &&
      form.maxPax &&
      Number(form.minPax) > Number(form.maxPax)
    ) {
      setFeedback('Minimum pax cannot be greater than maximum pax.');
      return;
    }

    if (form.endAt <= form.startAt) {
      setFeedback('The end date and time must be after the start date and time.');
      return;
    }

    if (form.bookingStartsAt > form.startAt) {
      setFeedback('Booking start must be on or before the event start date and time.');
      return;
    }

    const ticketBeforeBooking = ticketTypes.find((ticketType) => {
      if (ticketType === 'Walk-In') return false;
      return ticketOptions[ticketType].saleStart &&
        ticketOptions[ticketType].saleStart < form.bookingStartsAt;
    });

    if (ticketBeforeBooking) {
      setFeedback(`${ticketBeforeBooking} sale start cannot be before booking opens.`);
      return;
    }

    const invalidTicketWindow = ticketTypes.find((ticketType) => {
      const ticket = ticketOptions[ticketType];
      const isWalkIn = ticketType === 'Walk-In';
      const saleStart = isWalkIn
        ? form.startAt
        : ticket.saleStart;
      const saleEnd = isWalkIn
        ? form.endAt
        : ticket.saleEnd;
      return saleStart && saleEnd && saleEnd <= saleStart;
    });

    if (invalidTicketWindow) {
      setFeedback(`${invalidTicketWindow} sale end must be after its sale start.`);
      return;
    }

    // TODO: Persist the validated form, ticket, and table data to Supabase using the selected draft/publish action.
    setFeedback(
      action === 'publish'
        ? 'Event is ready to publish.'
        : 'Draft details are ready to save.',
    );
  }

  return (
    <div className="content-wrap event-create-wrap">
      <section className="page-heading event-create-heading" aria-labelledby="page-title">
        <div>
          <p className="eyebrow">Event setup</p>
          <h1 id="page-title">Create a new event</h1>
          <p className="page-description">
            Set the essential details before adding ticket, table, and promoter settings.
          </p>
        </div>
      </section>

      <form className="event-create-form" ref={formRef} onSubmit={handleSave}>
        <section className="event-create-section" aria-labelledby="basics-title">
          <div className="event-create-section__heading">
            <div>
              <p className="section-kicker">01</p>
              <h2 id="basics-title">Event basics</h2>
            </div>
          </div>

          <div className="event-create-grid">
            <label className="form-field">
              <span>Event Name</span>
              <input
                type="text"
                name="eventName"
                value={form.eventName}
                onChange={updateField}
                placeholder="Enter event name"
                required
              />
            </label>

            <label className="form-field">
              <span>Event Venue</span>
              <input
                type="text"
                name="eventVenue"
                value={form.eventVenue}
                onChange={updateField}
                placeholder="Enter venue"
                required
              />
            </label>

            <label className="form-field">
              <span>Event Location URL</span>
              <input
                type="url"
                name="eventLocationUrl"
                value={form.eventLocationUrl}
                onChange={(event) => updateLocationUrl(event.target.value)}
                placeholder="Paste a Google Maps link"
                required
              />
              <small className="form-field__hint">
                Google Maps location links are supported.
              </small>
            </label>

            <label className="form-field">
              <span>Event Location</span>
              <input
                type="text"
                name="eventLocation"
                value={form.eventLocation}
                onChange={(event) => updateLocation(event.target.value)}
                placeholder="Derived from the Google Maps link"
                required
              />
            </label>
          </div>
        </section>

        <section className="event-create-section" aria-labelledby="schedule-title">
          <div className="event-create-section__heading">
            <div>
              <p className="section-kicker">02</p>
              <h2 id="schedule-title">Schedule</h2>
            </div>
          </div>

          <div className="event-create-schedule">
            <fieldset className="schedule-block">
              <legend>Booking</legend>
              <div className="form-field">
                <label htmlFor="booking-start">Booking Starts</label>
                <DateTimePicker
                  id="booking-start"
                  label="Booking start"
                  value={form.bookingStartsAt}
                  onChange={(value) => setForm((current) => ({ ...current, bookingStartsAt: value }))}
                  required
                />
              </div>
            </fieldset>

            <fieldset className="schedule-block">
              <legend>Starts</legend>
              <div className="form-field">
                <label htmlFor="event-start">Event Start</label>
                <DateTimePicker
                  id="event-start"
                  label="Event start"
                  value={form.startAt}
                  onChange={(value) => setForm((current) => ({ ...current, startAt: value }))}
                  required
                />
              </div>
            </fieldset>

            <fieldset className="schedule-block">
              <legend>Ends</legend>
              <div className="form-field">
                <label htmlFor="event-end">Event End</label>
                <DateTimePicker
                  id="event-end"
                  label="Event end"
                  value={form.endAt}
                  onChange={(value) => setForm((current) => ({ ...current, endAt: value }))}
                  required
                />
              </div>
            </fieldset>
          </div>
        </section>

        <section className="event-create-section" aria-labelledby="tables-title">
          <div className="event-create-section__heading">
            <div>
              <p className="section-kicker">03</p>
              <h2 id="tables-title">Tables</h2>
            </div>
          </div>

          <div className="tables-config">
            <div className="table-overview-grid">
              <label className="form-field">
                <span>Table Count</span>
                <input
                  type="number"
                  name="tableCount"
                  value={form.tableCount}
                  onChange={updateField}
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  required
                />
              </label>

              <label className="form-field">
                <span>Min Pax</span>
                <input
                  type="text"
                  name="minPax"
                  value={form.minPax}
                  onChange={updateField}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                />
              </label>

              <label className="form-field">
                <span>Max Pax</span>
                <input
                  type="text"
                  name="maxPax"
                  value={form.maxPax}
                  onChange={updateField}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="0"
                />
              </label>

              <label className="form-field">
                <span>Consumables</span>
                <div className="credit-input">
                  <span aria-hidden="true">₱</span>
                  <input
                    type="number"
                    name="consumables"
                    value={form.consumables}
                    onChange={updateField}
                    min="0"
                    step="1"
                    inputMode="decimal"
                    placeholder="0"
                  />
                </div>
              </label>
            </div>

            <fieldset className="table-booking-access">
              <legend>Table booking access</legend>
              <p>Choose which invited roles can book tables for this event.</p>
              <div className="table-booking-access__options">
                {tableBookingRoles.map((role) => (
                  <label className="table-booking-access__option" key={role}>
                    <input
                      type="checkbox"
                      checked={form.tableBookingAccessRoles.includes(role)}
                      onChange={() => toggleTableBookingRole(role)}
                    />
                    <span>{role}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="table-tiers-heading">
              <div>
                <h3>Table tiers</h3>
                <p>Configure the inclusions available for each table type.</p>
              </div>
              <button className="add-tier-button" type="button" onClick={addTableTier}>
                <span aria-hidden="true">+</span>
                Add Tier
              </button>
            </div>

            <div className="table-tier-list">
              {tableTiers.map((tier, index) => (
                <fieldset className="table-tier" key={tier.id}>
                  <legend>Tier {index + 1}</legend>
                  {tableTiers.length > 1 && (
                    <button
                      className="remove-tier-button"
                      type="button"
                      aria-label={`Remove ${tier.name || `tier ${index + 1}`}`}
                      onClick={() => removeTableTier(tier.id)}
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  )}

                  <div className="table-tier-grid">
                    <label className="form-field table-tier-name">
                      <span>Tier Name</span>
                      <input
                        type="text"
                        value={tier.name}
                        onChange={(event) => updateTableTier(tier.id, 'name', event.target.value)}
                        placeholder="e.g. Premium"
                        required
                      />
                    </label>

                  </div>

                  {[
                    { field: 'bottleOptions', label: 'Bottles' },
                    { field: 'mixerOptions', label: 'Mixers' },
                  ].map((category) => (
                    <div className="inclusion-group" key={category.field}>
                      <div className="inclusion-group__heading">
                        <h4>{category.label}</h4>
                        <button
                          className="add-option-button"
                          type="button"
                          onClick={() => addInclusionOption(tier.id, category.field)}
                        >
                          <span aria-hidden="true">+</span>
                          Add {category.label === 'Bottles' ? 'Bottle' : 'Mixer'}
                        </button>
                      </div>

                      <div className="inclusion-option-list">
                        {tier[category.field].map((option) => (
                          <div className="inclusion-option" key={option.id}>
                            <label className="form-field">
                              <span>{category.label === 'Bottles' ? 'Bottle Option' : 'Mixer Option'}</span>
                              <input
                                type="text"
                                value={option.name}
                                onChange={(event) =>
                                  updateInclusionOption(
                                    tier.id,
                                    category.field,
                                    option.id,
                                    'name',
                                    event.target.value,
                                  )
                                }
                                placeholder={
                                  category.field === 'bottleOptions'
                                    ? 'e.g. Jack Daniel’s'
                                    : 'e.g. Coca-Cola'
                                }
                              />
                            </label>
                            <div className="form-field inclusion-option__quantity">
                              <div className="inclusion-option__quantity-heading">
                                <span id={`quantity-label-${tier.id}-${category.field}-${option.id}`}>
                                  Quantity
                                </span>
                                {tier[category.field].length > 1 && (
                                  <button
                                    className="remove-option-button"
                                    type="button"
                                    aria-label={`Remove ${option.name || category.label} option`}
                                    onClick={() =>
                                      removeInclusionOption(tier.id, category.field, option.id)
                                    }
                                  >
                                    <span aria-hidden="true">×</span>
                                  </button>
                                )}
                              </div>
                              <input
                                aria-labelledby={`quantity-label-${tier.id}-${category.field}-${option.id}`}
                                type="number"
                                value={option.quantity}
                                onChange={(event) =>
                                  updateInclusionOption(
                                    tier.id,
                                    category.field,
                                    option.id,
                                    'quantity',
                                    event.target.value,
                                  )
                                }
                                min="0"
                                step="1"
                                inputMode="numeric"
                                placeholder="0"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </fieldset>
              ))}
            </div>
          </div>
        </section>

        <section className="event-create-section" aria-labelledby="tickets-title">
          <div className="event-create-section__heading">
            <div>
              <p className="section-kicker">04</p>
              <h2 id="tickets-title">Tickets</h2>
            </div>
          </div>

          <div className="ticket-config">
            <p className="ticket-config__intro">
              Set the price and active sale window for each ticket type.
            </p>

            <div className="ticket-list">
              {ticketTypes.map((ticketType) => {
                const isWalkIn = ticketType === 'Walk-In';
                const ticket = ticketOptions[ticketType];
                const ticketId = ticketType.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                const saleStart = isWalkIn
                  ? form.startAt
                  : ticket.saleStart;
                const saleEnd = isWalkIn
                  ? form.endAt
                  : ticket.saleEnd;

                return (
                  <fieldset className="ticket-card" key={ticketType}>
                    <legend>{ticketType}</legend>
                    <div className="ticket-card__heading">
                      <h3>{ticketType}</h3>
                      {isWalkIn && (
                        <span className="ticket-lock-indicator">
                          <span aria-hidden="true">⌑</span>
                          Follows event schedule
                        </span>
                      )}
                    </div>

                    <div className="ticket-fields">
                      <label className="form-field ticket-price">
                        <span>Price</span>
                        <div className="credit-input">
                          <span aria-hidden="true">₱</span>
                          <input
                            type="number"
                            value={ticket.price}
                            onChange={(event) =>
                              updateTicketOption(ticketType, 'price', event.target.value)
                            }
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            placeholder="0.00"
                            required
                          />
                        </div>
                      </label>

                      <div className="form-field">
                        <label htmlFor={`ticket-${ticketId}-start`}>Sale Starts</label>
                        <DateTimePicker
                          id={`ticket-${ticketId}-start`}
                          label={`${ticketType} sale start`}
                          value={saleStart}
                          onChange={(value) =>
                            updateTicketOption(ticketType, 'saleStart', value)
                          }
                          readOnly={isWalkIn}
                          required={!isWalkIn}
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor={`ticket-${ticketId}-end`}>Sale Ends</label>
                        <DateTimePicker
                          id={`ticket-${ticketId}-end`}
                          label={`${ticketType} sale end`}
                          value={saleEnd}
                          onChange={(value) =>
                            updateTicketOption(ticketType, 'saleEnd', value)
                          }
                          readOnly={isWalkIn}
                          required={!isWalkIn}
                        />
                      </div>
                    </div>
                    {isWalkIn && (
                      <p className="ticket-window-note">
                        Walk-In availability is locked to the event start and end times in Section 02.
                      </p>
                    )}
                  </fieldset>
                );
              })}
            </div>
          </div>
        </section>

        {feedback && (
          <p className="form-feedback" role="status" aria-live="polite">
            {feedback}
          </p>
        )}

        <div className="event-create-actions">
          <a className="secondary-button" href="#events">Cancel</a>
          <button
            className="secondary-button secondary-button--draft"
            type="submit"
            name="formAction"
            value="draft"
          >
            Save as Draft
          </button>
          <button
            className="primary-button"
            type="submit"
            name="formAction"
            value="publish"
          >
            Publish Event
          </button>
        </div>
      </form>
    </div>
  );
}

export default EventCreationPage;
