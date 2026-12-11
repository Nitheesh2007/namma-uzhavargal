/**
 * Formats an ISO timestamp into local date (YYYY-MM-DD or localized display)
 * and time strings using Asia/Kolkata or local browser timezone consistently.
 */
export function formatDateForDisplay(isoString, lang = 'ta') {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(date);
}

export function formatTimeForDisplay(isoString, lang = 'ta') {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

/**
 * Returns YYYY-MM-DD in the user's local timezone for date filtering & today comparison.
 */
export function toLocalDateKey(isoStringOrDate) {
  const date = isoStringOrDate instanceof Date ? isoStringOrDate : new Date(isoStringOrDate);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Escapes a single CSV field safely (RFC 4180 + spreadsheet formula injection guard).
 */
function escapeCsvCell(value) {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Generates and triggers a UTF-8 BOM CSV download for Excel compatibility with Tamil text.
 */
export function exportRegistrationsToCsv(rows, filename = 'namma-uzhavargal-registrations.csv') {
  const headers = [
    'Serial Number',
    'Full Name',
    'Mobile Number',
    'District',
    'Registration Date',
    'Registration Time',
    'Created At (ISO)',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row, index) => {
      const dateStr = formatDateForDisplay(row.created_at, 'en');
      const timeStr = formatTimeForDisplay(row.created_at, 'en');
      return [
        index + 1,
        row.full_name,
        row.mobile_number,
        row.district,
        dateStr,
        timeStr,
        row.created_at,
      ]
        .map(escapeCsvCell)
        .join(',');
    }),
  ];

  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
