/**
 * Formats a YYYY-MM-DD date string into a readable local date (e.g., "Jan 22, 2027").
 */
export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const parts = String(dateString).split('-');
  if (parts.length !== 3) return dateString;

  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(year, month, day);

  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats a timestamp string for display in the Admin Dashboard.
 */
export function formatTimestamp(timestampString) {
  if (!timestampString) return 'N/A';
  const date = new Date(timestampString);
  if (Number.isNaN(date.getTime())) return timestampString;
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Returns true when today's local calendar date is strictly past the registration deadline.
 */
export function isDeadlinePassed(deadlineString) {
  if (!deadlineString) return false;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;
  return today > String(deadlineString).slice(0, 10);
}

/**
 * Basic email format check for client-side form validation.
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}
