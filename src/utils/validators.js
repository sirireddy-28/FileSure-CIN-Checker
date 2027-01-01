import {
  COMPANY_TYPE_MAP,
  LISTING_STATUS_MAP,
  MIN_INCORPORATION_YEAR,
  STATE_CODE_MAP,
  UNVERIFIED_STATE_CODE_MAP,
  getMapEntry,
} from '../data/mcaMappings.js';
import { decodeCIN, decodeLLPIN, splitCINSegments } from './decoders.js';

const LLPIN_REGEX = /^[A-Z]{3}-[0-9]{4}$/;
const FIVE_DIGITS_REGEX = /^[0-9]{5}$/;
const FOUR_DIGITS_REGEX = /^[0-9]{4}$/;
const SIX_DIGITS_REGEX = /^[0-9]{6}$/;
const LINE_SPLIT_REGEX = /\r\n|\r|\n|\u2028|\u2029/;

// Common invisible/zero-width/format characters often pasted from PDFs or web pages.
const HIDDEN_CHARS_REGEX = /[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/;
const NON_ASCII_REGEX = /[^\x20-\x7E]/;
const INTERNAL_WHITESPACE_REGEX = /\s/;
const HAS_ALPHANUMERIC_REGEX = /[A-Za-z0-9]/;

/**
 * Guarantees every validator result shares the exact same shape
 * (always including `errors` and `warnings` arrays).
 */
function buildValidationResult({
  isValid,
  idType,
  errors = [],
  warnings = [],
  decoded = null,
}) {
  return {
    isValid: Boolean(isValid),
    idType,
    errors: Array.isArray(errors) ? errors : [],
    warnings: Array.isArray(warnings) ? warnings : [],
    decoded: decoded ?? null,
  };
}

/**
 * Truncates long values strictly for human-readable error strings while leaving
 * the underlying stored data untouched.
 */
function previewValue(value, maxLength = 40) {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}…`;
}

/**
 * Splits raw textarea text into non-empty trimmed lines while keeping each
 * entry's original 1-based line number from the user input.
 * Supports LF, CRLF, standalone CR, and Unicode line/paragraph separators.
 */
export function parseInputLines(rawText) {
  if (typeof rawText !== 'string' || rawText.length === 0) {
    return [];
  }

  const lines = rawText.split(LINE_SPLIT_REGEX);
  const parsed = [];

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (trimmed.length === 0) {
      continue;
    }

    parsed.push({
      lineNumber: i + 1,
      raw: lines[i],
      trimmed,
      normalized: trimmed.toUpperCase(),
    });
  }

  return parsed;
}

/**
 * Detects character-level issues BEFORE calling .toUpperCase(), preventing
 * Unicode expansion bypasses (e.g., "ﬂ" -> "FL" turning 20 chars into 21).
 */
function inspectRawCharacters(trimmed) {
  const errors = [];

  if (HIDDEN_CHARS_REGEX.test(trimmed)) {
    errors.push(
      'Contains hidden/invisible (zero-width or formatting) character(s). Remove invisible characters copied from PDFs or web pages.'
    );
  }

  if (INTERNAL_WHITESPACE_REGEX.test(trimmed)) {
    errors.push(
      'Contains internal whitespace. CIN and LLPIN numbers must not have spaces inside them.'
    );
  }

  // Strip hidden chars when checking printable non-ASCII so we don't duplicate
  // the same complaint unless other non-ASCII symbols are also present.
  const withoutHidden = trimmed.replace(new RegExp(HIDDEN_CHARS_REGEX.source, 'g'), '');
  if (NON_ASCII_REGEX.test(withoutHidden)) {
    errors.push(
      'Contains non-ASCII character(s). Only standard English letters (A–Z, a–z), digits (0–9), and hyphens (-) are allowed.'
    );
  }

  return errors;
}

/**
 * Returns true only when a short input genuinely looks like an attempted LLPIN.
 * Plain words ("HELLO"), plain digits ("12345"), and punctuation-only strings
 * return false so they are classified as "Unrecognized" with no misleading labels.
 */
function isLLPINAttempt(upperValue) {
  if (upperValue.length >= 12) {
    return false;
  }

  if (!HAS_ALPHANUMERIC_REGEX.test(upperValue)) {
    return false;
  }

  // Missing hyphen mistake (e.g., "AAA1234")
  if (/^[A-Z]{3}[0-9]{4}$/.test(upperValue)) {
    return true;
  }

  // Contains a hyphen or underscore alongside alphanumeric characters
  return upperValue.includes('-') || upperValue.includes('_');
}

/**
 * Returns true only when an input reasonably resembles an attempted CIN.
 */
function isCINAttempt(upperValue) {
  if (!HAS_ALPHANUMERIC_REGEX.test(upperValue)) {
    return false;
  }

  return upperValue.length >= 18;
}

/**
 * Validates an ASCII uppercase string against the LLPIN format: AAA-1234.
 */
export function validateLLPIN(value, extraErrors = []) {
  const errors = [...extraErrors];
  const warnings = [];

  if (errors.length === 0 && LLPIN_REGEX.test(value)) {
    const [, serialDigits] = value.split('-');
    if (serialDigits === '0000') {
      warnings.push(
        'LLPIN serial digits are 0000. MCA LLPIN numbering typically starts from 0001; verify manually against official MCA records.'
      );
    }

    return buildValidationResult({
      isValid: true,
      idType: 'LLPIN',
      errors,
      warnings,
      decoded: decodeLLPIN(value),
    });
  }

  if (value.includes('_')) {
    errors.push('LLPIN must use a hyphen (-) separator, not an underscore (_).');
  } else if (!value.includes('-')) {
    errors.push(
      'LLPIN must include a hyphen (-) between 3 letters and 4 digits (e.g., AAA-1234).'
    );
  }

  const parts = value.split(/[-_]/);
  if (parts.length > 2) {
    errors.push(
      'LLPIN must contain only one hyphen separating 3 letters and 4 digits.'
    );
  } else if (parts.length === 2) {
    const [prefix, suffix] = parts;

    if (!/^[A-Z]{3}$/.test(prefix)) {
      errors.push(
        `LLPIN prefix "${previewValue(prefix || '(empty)')}" must contain exactly 3 English letters (A–Z).`
      );
    }

    if (!/^[0-9]{4}$/.test(suffix)) {
      errors.push(
        `LLPIN suffix "${previewValue(suffix || '(empty)')}" must contain exactly 4 digits (0–9).`
      );
    }
  } else if (value.length !== 8) {
    errors.push(
      `Invalid length (${value.length}). An LLPIN must be 8 characters including the hyphen (e.g., AAA-1234), and a CIN must be 21 characters.`
    );
  }

  return buildValidationResult({
    isValid: false,
    idType: 'Malformed LLPIN',
    errors,
    warnings,
    decoded: null,
  });
}

/**
 * Validates an ASCII uppercase string against the 21-character MCA CIN format.
 * Checks every segment independently so all detectable errors are returned together.
 */
export function validateCIN(
  value,
  currentYear = new Date().getFullYear(),
  extraErrors = []
) {
  const errors = [...extraErrors];
  const warnings = [];

  if (value.length !== 21) {
    errors.push(
      `Invalid length (${value.length.toLocaleString()}). A CIN must contain exactly 21 characters (and an LLPIN must match AAA-1234).`
    );

    if (/[^A-Z0-9\s]/.test(value) && extraErrors.length === 0) {
      errors.push(
        'CIN must contain only English letters (A–Z) and digits (0–9).'
      );
    }

    return buildValidationResult({
      isValid: false,
      idType: 'Malformed CIN',
      errors,
      warnings,
      decoded: null,
    });
  }

  if (/[^A-Z0-9]/.test(value) && extraErrors.length === 0) {
    errors.push('CIN must contain only English letters (A–Z) and digits (0–9).');
  }

  const {
    listingCode,
    industryCode,
    stateCode,
    incorporationYear,
    companyTypeCode,
    registrationNumber,
  } = splitCINSegments(value);

  // 1. Listing status (character 1)
  if (!getMapEntry(LISTING_STATUS_MAP, listingCode)) {
    errors.push(
      `Position 1 ("${listingCode}"): Listing status must be L (Listed) or U (Unlisted).`
    );
  }

  // 2. Industry / NIC code (characters 2–6)
  if (!FIVE_DIGITS_REGEX.test(industryCode)) {
    errors.push(
      `Positions 2–6 ("${industryCode}"): Industry code must contain exactly 5 digits.`
    );
  }

  // 3. State / UT / RoC code (characters 7–8)
  const verifiedState = getMapEntry(STATE_CODE_MAP, stateCode);
  const unverifiedState = getMapEntry(UNVERIFIED_STATE_CODE_MAP, stateCode);

  if (!verifiedState) {
    if (unverifiedState) {
      warnings.push(
        `Positions 7–8 ("${stateCode}"): Unverified state code (${unverifiedState.name}). ${unverifiedState.note}`
      );
    } else {
      errors.push(
        `Positions 7–8 ("${stateCode}"): Unrecognized state, union territory, or RoC code.`
      );
    }
  }

  // 4. Incorporation year (characters 9–12)
  if (!FOUR_DIGITS_REGEX.test(incorporationYear)) {
    errors.push(
      `Positions 9–12 ("${incorporationYear}"): Incorporation year must contain exactly 4 digits.`
    );
  } else {
    const yearNum = Number(incorporationYear);
    if (yearNum < MIN_INCORPORATION_YEAR) {
      errors.push(
        `Positions 9–12 ("${incorporationYear}"): Incorporation year cannot be earlier than ${MIN_INCORPORATION_YEAR} (documented minimum-year assumption).`
      );
    } else if (yearNum > currentYear) {
      errors.push(
        `Positions 9–12 ("${incorporationYear}"): Incorporation year cannot be in the future (current year: ${currentYear}).`
      );
    }
  }

  // 5. Company type code (characters 13–15)
  if (!getMapEntry(COMPANY_TYPE_MAP, companyTypeCode)) {
    errors.push(
      `Positions 13–15 ("${companyTypeCode}"): Unrecognized MCA company type code.`
    );
  }

  // 6. Registration serial number (characters 16–21)
  if (!SIX_DIGITS_REGEX.test(registrationNumber)) {
    errors.push(
      `Positions 16–21 ("${registrationNumber}"): Registration number must contain exactly 6 digits.`
    );
  } else if (registrationNumber === '000000') {
    warnings.push(
      'Positions 16–21 ("000000"): All-zero registration number. Verify manually against official MCA records.'
    );
  }

  return buildValidationResult({
    isValid: errors.length === 0,
    idType: 'CIN',
    errors,
    warnings,
    decoded: decodeCIN(value, currentYear),
  });
}

/**
 * Validates a single raw identifier string as either a CIN or an LLPIN.
 * Checks raw ASCII characters and length BEFORE calling .toUpperCase().
 */
export function validateIdentifier(rawInput, options = {}) {
  const { currentYear = new Date().getFullYear() } = options;
  const trimmed = String(rawInput ?? '').trim();

  if (trimmed.length === 0) {
    return {
      normalized: '',
      ...buildValidationResult({
        isValid: false,
        idType: 'Empty',
        errors: ['Input is empty.'],
        warnings: [],
        decoded: null,
      }),
    };
  }

  // Inspect raw characters BEFORE uppercasing so Unicode expansions cannot bypass length checks.
  const rawCharErrors = inspectRawCharacters(trimmed);
  const onlyHiddenChars =
    trimmed.replace(new RegExp(HIDDEN_CHARS_REGEX.source, 'g'), '').trim()
      .length === 0;

  if (onlyHiddenChars) {
    return {
      normalized: trimmed,
      ...buildValidationResult({
        isValid: false,
        idType: 'Unrecognized',
        errors: [
          'Contains only hidden/invisible (zero-width or formatting) character(s).',
        ],
        warnings: [],
        decoded: null,
      }),
    };
  }

  if (rawCharErrors.length > 0) {
    // Preserve raw trimmed value (do not let ligatures/sharp-s silently expand).
    const looksLikeCIN = trimmed.length >= 18 && HAS_ALPHANUMERIC_REGEX.test(trimmed);
    const looksLikeLLPIN =
      trimmed.length <= 12 &&
      HAS_ALPHANUMERIC_REGEX.test(trimmed) &&
      (trimmed.includes('-') || trimmed.includes('_'));

    const errors = [...rawCharErrors];
    if (looksLikeCIN && trimmed.length !== 21) {
      errors.push(
        `Invalid length (${trimmed.length.toLocaleString()}). A CIN must contain exactly 21 characters (and an LLPIN must match AAA-1234).`
      );
    } else if (!looksLikeCIN && !looksLikeLLPIN) {
      errors.push(
        `Invalid length (${trimmed.length.toLocaleString()}). Expected a 21-character CIN or an 8-character LLPIN (e.g., AAA-1234).`
      );
    }

    return {
      normalized: trimmed,
      ...buildValidationResult({
        isValid: false,
        idType: looksLikeCIN
          ? 'Malformed CIN'
          : looksLikeLLPIN
            ? 'Malformed LLPIN'
            : 'Unrecognized',
        errors,
        warnings: [],
        decoded: null,
      }),
    };
  }

  // Safe to uppercase now that input is guaranteed printable ASCII with no internal whitespace.
  const normalized = trimmed.toUpperCase();

  if (LLPIN_REGEX.test(normalized)) {
    return { normalized, ...validateLLPIN(normalized) };
  }

  if (normalized.length === 21 && HAS_ALPHANUMERIC_REGEX.test(normalized)) {
    return { normalized, ...validateCIN(normalized, currentYear) };
  }

  if (isLLPINAttempt(normalized)) {
    return { normalized, ...validateLLPIN(normalized) };
  }

  if (isCINAttempt(normalized)) {
    return { normalized, ...validateCIN(normalized, currentYear) };
  }

  return {
    normalized,
    ...buildValidationResult({
      isValid: false,
      idType: 'Unrecognized',
      errors: [
        `Unrecognized identifier format (length ${normalized.length.toLocaleString()}). Expected a 21-character CIN (e.g., L17110MH1973PLC019786) or an 8-character LLPIN (e.g., AAA-1234).`,
      ],
      warnings: [],
      decoded: null,
    }),
  };
}

/**
 * Parses and validates a multi-line text block in a single O(n) pass.
 * Preserves input order, original 1-based line numbers, and flags duplicates consistently.
 */
export function validateBatch(rawText, options = {}) {
  const entries = parseInputLines(rawText);
  const firstSeenLine = new Map();

  let validCount = 0;
  let invalidCount = 0;
  let warningCount = 0;
  let duplicateCount = 0;

  const results = entries.map((entry) => {
    const validation = validateIdentifier(entry.trimmed, options);
    const dedupeKey = validation.normalized;
    const existingLine = firstSeenLine.get(dedupeKey);
    const isDuplicate = existingLine !== undefined;

    if (isDuplicate) {
      duplicateCount += 1;
    } else {
      firstSeenLine.set(dedupeKey, entry.lineNumber);
    }

    if (validation.isValid) {
      validCount += 1;
    } else {
      invalidCount += 1;
    }

    if (validation.warnings.length > 0) {
      warningCount += 1;
    }

    return {
      lineNumber: entry.lineNumber,
      originalInput: entry.trimmed,
      wasNormalized:
        validation.isValid && entry.trimmed !== validation.normalized
          ? true
          : !NON_ASCII_REGEX.test(entry.trimmed) &&
            entry.trimmed !== validation.normalized,
      isDuplicate,
      duplicateOfLine: isDuplicate ? existingLine : null,
      ...validation,
    };
  });

  return {
    results,
    summary: {
      total: results.length,
      valid: validCount,
      invalid: invalidCount,
      warnings: warningCount,
      duplicates: duplicateCount,
    },
  };
}
