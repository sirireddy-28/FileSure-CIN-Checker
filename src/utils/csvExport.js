/**
 * Safe CSV export utility for FileSure CIN & LLPIN Checker results.
 *
 * Security & spreadsheet notes:
 * - Protects against CSV formula injection by prefixing values that start with
 *   =, +, -, @, tab (\t), or carriage return (\r) with a single quote (').
 * - Quotes cells per RFC 4180 (escapes internal quotes by doubling them).
 * - Preserves leading zeros (e.g., "019786", "01631") in the raw CSV text.
 *   However, spreadsheet apps such as Microsoft Excel may still auto-convert
 *   numeric-looking columns if opened directly by double-clicking. Users who
 *   need leading zeros preserved in Excel should import the CSV via
 *   Data -> From Text/CSV and set those columns to "Text".
 */

const FORMULA_INJECTION_REGEX = /^[=+\-@\t\r]/;

export const CSV_HEADERS = [
  'Line Number',
  'Original Input',
  'Normalized Value',
  'Validation Status',
  'ID Type',
  'Entity Type',
  'Listing Status',
  'Industry Code',
  'State / UT / RoC',
  'Incorporation Year',
  'Company Type',
  'Registration Number',
  'Is Duplicate',
  'Duplicate Of Line',
  'Warnings',
  'Errors',
];

/**
 * Neutralizes spreadsheet formula injection and applies RFC 4180 CSV escaping.
 */
export function escapeCsvCell(rawValue) {
  let text = rawValue === null || rawValue === undefined ? '' : String(rawValue);

  if (FORMULA_INJECTION_REGEX.test(text)) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function getValidationStatusLabel(item) {
  const warnings = Array.isArray(item?.warnings) ? item.warnings : [];
  if (!item?.isValid) {
    return 'Invalid Format';
  }
  if (warnings.length > 0) {
    return 'Valid Format (Warning)';
  }
  return 'Valid Format';
}

/**
 * Converts the full validated results array into a UTF-8 CSV string (with BOM).
 */
export function buildResultsCsv(results) {
  const safeResults = Array.isArray(results) ? results : [];
  const rows = [CSV_HEADERS.map(escapeCsvCell).join(',')];

  for (const item of safeResults) {
    const warnings = Array.isArray(item?.warnings) ? item.warnings : [];
    const errors = Array.isArray(item?.errors) ? item.errors : [];
    const decoded = item?.decoded ?? null;

    const cells = [
      item?.lineNumber ?? '',
      item?.originalInput ?? '',
      item?.normalized ?? '',
      getValidationStatusLabel(item),
      item?.idType ?? '',
      decoded?.entityType ?? '',
      decoded?.listingStatus ?? '',
      decoded?.industryCode ?? '',
      decoded?.state ?? '',
      decoded?.incorporationYear ?? '',
      decoded?.companyType ?? '',
      decoded?.registrationNumber ?? '',
      item?.isDuplicate ? 'Yes' : 'No',
      item?.duplicateOfLine ?? '',
      warnings.join(' | '),
      errors.join(' | '),
    ];

    rows.push(cells.map(escapeCsvCell).join(','));
  }

  return `\uFEFF${rows.join('\r\n')}`;
}

/**
 * Triggers a browser download for the exported CSV report.
 */
export function downloadResultsCsv(results, filename = 'filesure-cin-llpin-results.csv') {
  const csvContent = buildResultsCsv(results);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release the object URL after the browser initiates the download.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
