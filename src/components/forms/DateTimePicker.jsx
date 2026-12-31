import { useEffect, useRef, useState } from 'react';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hourOptions = Array.from({ length: 12 }, (_, index) => String(index + 1));
const minuteOptions = ['00', '15', '30', '45'];
const periodOptions = ['AM', 'PM'];

function normalizeMinute(value) {
  const minute = Number(value);
  const increment = Number.isFinite(minute)
    ? Math.min(45, Math.round(minute / 15) * 15)
    : 0;
  return String(increment).padStart(2, '0');
}

function getCurrentTimeValue() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${normalizeMinute(now.getMinutes())}`;
}

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTimeParts(value) {
  if (value) {
    const [hour, minute] = value.split(':').map(Number);
    return {
      hour: String(hour % 12 || 12),
      minute: normalizeMinute(minute),
      period: hour >= 12 ? 'PM' : 'AM',
    };
  }

  const now = new Date();
  return {
    hour: String(now.getHours() % 12 || 12),
    minute: normalizeMinute(now.getMinutes()),
    period: now.getHours() >= 12 ? 'PM' : 'AM',
  };
}

function toTimeValue({ hour, minute, period }) {
  const hour24 = Number(hour) % 12 + (period === 'PM' ? 12 : 0);
  return `${String(hour24).padStart(2, '0')}:${normalizeMinute(minute)}`;
}

function formatTime(value) {
  if (!value) return '';
  const { hour, minute, period } = getTimeParts(value);
  return `${hour}:${minute} ${period}`;
}

function formatDateTime(value) {
  if (!value) return '';
  const [dateValue, timeValue] = value.split('T');
  const [year, month, day] = dateValue.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const formattedDate = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  return `${formattedDate} · ${formatTime(timeValue)}`;
}

function getCalendarDays(monthDate) {
  const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const gridStart = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay(),
  );
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index,
    );
    return {
      date,
      value: toDateValue(date),
      isCurrentMonth: date.getMonth() === monthDate.getMonth(),
    };
  });
}

function DateTimePicker({ id, label, value, onChange, readOnly = false, required = false }) {
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTimeMenu, setActiveTimeMenu] = useState('');
  const [visibleMonth, setVisibleMonth] = useState(() => new Date());
  const [timeValue, setTimeValue] = useState(() => value?.split('T')[1] || getCurrentTimeValue());
  const selectedDate = value ? value.split('T')[0] : '';
  const timeParts = getTimeParts(timeValue);
  const dialogId = `${id}-picker`;
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(visibleMonth);
  const calendarDays = getCalendarDays(visibleMonth);

  useEffect(() => {
    if (!value) return;
    setTimeValue(value.split('T')[1] || '');
    const [year, month, day] = value.split('T')[0].split('-').map(Number);
    setVisibleMonth(new Date(year, month - 1, day));
  }, [value]);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) {
        setIsOpen(false);
        setActiveTimeMenu('');
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setActiveTimeMenu('');
        inputRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function updateTime(part, nextValue) {
    const nextParts = { ...timeParts, [part]: nextValue };
    const nextTime = toTimeValue(nextParts);
    setTimeValue(nextTime);
    if (selectedDate) onChange(`${selectedDate}T${nextTime}`);
    setActiveTimeMenu('');
  }

  function selectDate(dateValue) {
    onChange(`${dateValue}T${toTimeValue(timeParts)}`);
    const [year, month, day] = dateValue.split('-').map(Number);
    setVisibleMonth(new Date(year, month - 1, day));
  }

  function changeMonth(offset) {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + offset, 1),
    );
  }

  function handleInputKeyDown(event) {
    if (readOnly) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function renderTimeMenu(menuName, labelText, options, currentValue) {
    const isActive = activeTimeMenu === menuName;
    return (
      <div className="datetime-picker__time-control">
        <button
          className="datetime-picker__time-trigger"
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isActive}
          aria-label={`Select ${labelText}`}
          onClick={() => setActiveTimeMenu(isActive ? '' : menuName)}
        >
          {currentValue}
          <span aria-hidden="true">⌄</span>
        </button>
        {isActive && (
          <div
            className="datetime-picker__time-menu"
            role="listbox"
            aria-label={labelText}
          >
            {options.map((option) => (
              <button
                className={`datetime-picker__time-option${option === currentValue ? ' datetime-picker__time-option--selected' : ''}`}
                type="button"
                role="option"
                aria-selected={option === currentValue}
                key={option}
                onClick={() => updateTime(menuName, option)}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="datetime-picker" ref={rootRef}>
      <input
        className={`datetime-picker__input${readOnly ? ' datetime-picker__input--readonly' : ''}`}
        id={id}
        type="text"
        ref={inputRef}
        value={formatDateTime(value)}
        placeholder="Select date and time"
        readOnly
        required={required}
        aria-required={required}
        aria-haspopup={readOnly ? undefined : 'dialog'}
        aria-expanded={readOnly ? undefined : isOpen}
        aria-controls={readOnly ? undefined : dialogId}
        onClick={() => {
          if (!readOnly) setIsOpen((open) => !open);
        }}
        onKeyDown={handleInputKeyDown}
      />
      <span className="datetime-picker__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
          <path d="M7.5 3.5v4M16.5 3.5v4M3.5 10h17" />
        </svg>
      </span>

      {isOpen && !readOnly && (
        <div
          className="datetime-picker__popover"
          id={dialogId}
          role="dialog"
          aria-label={`${label} date and time`}
        >
          <div className="datetime-picker__month">
            <button
              className="datetime-picker__month-button"
              type="button"
              aria-label="Previous month"
              onClick={() => changeMonth(-1)}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <strong>{monthLabel}</strong>
            <button
              className="datetime-picker__month-button"
              type="button"
              aria-label="Next month"
              onClick={() => changeMonth(1)}
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>

          <div className="datetime-picker__weekdays" aria-hidden="true">
            {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
          </div>

          <div className="datetime-picker__calendar">
            {calendarDays.map(({ date, value: dayValue, isCurrentMonth }) => {
              const isSelected = selectedDate === dayValue;
              const isToday = toDateValue(new Date()) === dayValue;
              return (
                <button
                  className={[
                    'datetime-picker__day',
                    isCurrentMonth ? '' : 'datetime-picker__day--outside',
                    isSelected ? 'datetime-picker__day--selected' : '',
                    isToday ? 'datetime-picker__day--today' : '',
                  ].filter(Boolean).join(' ')}
                  type="button"
                  aria-label={new Intl.DateTimeFormat(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  }).format(date)}
                  aria-pressed={isSelected}
                  key={dayValue}
                  onClick={() => selectDate(dayValue)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="datetime-picker__time">
            <div className="datetime-picker__time-title">Time</div>
            <div className="datetime-picker__time-selectors">
              {renderTimeMenu('hour', 'hour', hourOptions, timeParts.hour)}
              {renderTimeMenu('minute', 'minute', minuteOptions, timeParts.minute)}
              {renderTimeMenu('period', 'AM or PM', periodOptions, timeParts.period)}
            </div>
          </div>

          <div className="datetime-picker__actions">
            <button
              className="datetime-picker__clear"
              type="button"
              onClick={() => {
                onChange('');
                setActiveTimeMenu('');
              }}
            >
              Clear
            </button>
            <button
              className="datetime-picker__done"
              type="button"
              onClick={() => {
                setIsOpen(false);
                setActiveTimeMenu('');
                inputRef.current?.focus();
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateTimePicker;
