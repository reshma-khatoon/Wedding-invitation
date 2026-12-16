(() => {
  'use strict';

  const value = document.getElementById('weddingCountdown').dataset.weddingDatetime;
  const display = document.getElementById('venueDateTime');
  const parts = value && value.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/);

  if (!parts || !Number.isFinite(Date.parse(value))) {
    display.textContent = 'Wedding date and time unavailable.';
    console.error('Invalid wedding date for the venue page:', value);
    return;
  }

  const localTime = new Date(`${parts[1]}T${parts[2]}:00Z`);
  const formatted = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC'
  }).format(localTime);
  const offset = parts[3] === 'Z' ? 'UTC' : `UTC${parts[3]}`;
  display.dateTime = value;
  display.textContent = `${formatted} (${offset})`;
})();
