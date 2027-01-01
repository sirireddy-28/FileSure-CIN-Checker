import {
  COMPANY_TYPE_MAP,
  LISTING_STATUS_MAP,
  MIN_INCORPORATION_YEAR,
  STATE_CODE_MAP,
  UNVERIFIED_STATE_CODE_MAP,
  getMapEntry,
} from '../data/mcaMappings.js';

/**
 * Splits a 21-character uppercase CIN string into its 6 raw segments.
 */
export function splitCINSegments(cin) {
  return {
    listingCode: cin.slice(0, 1),
    industryCode: cin.slice(1, 6),
    stateCode: cin.slice(6, 8),
    incorporationYear: cin.slice(8, 12),
    companyTypeCode: cin.slice(12, 15),
    registrationNumber: cin.slice(15, 21),
  };
}

/**
 * Decodes a 21-character CIN string into human-readable display fields.
 * Clearly marks EVERY invalid or unverified segment so partial decoding
 * never misleads the user.
 */
export function decodeCIN(cin, currentYear = new Date().getFullYear()) {
  const segments = splitCINSegments(cin);
  const listingStatus = getMapEntry(LISTING_STATUS_MAP, segments.listingCode);
  const verifiedState = getMapEntry(STATE_CODE_MAP, segments.stateCode);
  const unverifiedState = getMapEntry(UNVERIFIED_STATE_CODE_MAP, segments.stateCode);
  const companyTypeName = getMapEntry(COMPANY_TYPE_MAP, segments.companyTypeCode);

  let stateDisplay = `Invalid (${segments.stateCode || '—'})`;
  let stateNote = null;

  if (verifiedState) {
    stateDisplay = `${verifiedState.name} (${segments.stateCode})`;
    stateNote = verifiedState.note ?? null;
  } else if (unverifiedState) {
    stateDisplay = `${unverifiedState.name} (${segments.stateCode})`;
    stateNote = unverifiedState.note;
  }

  let yearDisplay = `Invalid (${segments.incorporationYear || '—'})`;
  if (/^\d{4}$/.test(segments.incorporationYear)) {
    const yearNum = Number(segments.incorporationYear);
    if (yearNum >= MIN_INCORPORATION_YEAR && yearNum <= currentYear) {
      yearDisplay = segments.incorporationYear;
    } else {
      yearDisplay = `Invalid (${segments.incorporationYear})`;
    }
  }

  return {
    entityType: 'Company',
    listingStatus: listingStatus
      ? `${listingStatus} (${segments.listingCode})`
      : `Invalid (${segments.listingCode || '—'})`,
    industryCode: /^\d{5}$/.test(segments.industryCode)
      ? segments.industryCode
      : `Invalid (${segments.industryCode || '—'})`,
    state: stateDisplay,
    stateNote,
    incorporationYear: yearDisplay,
    companyType: companyTypeName
      ? `${companyTypeName} (${segments.companyTypeCode})`
      : `Invalid (${segments.companyTypeCode || '—'})`,
    registrationNumber: /^\d{6}$/.test(segments.registrationNumber)
      ? segments.registrationNumber
      : `Invalid (${segments.registrationNumber || '—'})`,
  };
}

/**
 * Decodes a valid LLPIN (e.g., "AAA-1234").
 * Per MCA rules, LLPIN does not encode state, incorporation year, listing status,
 * or industry classification — so those fields are explicitly marked rather than invented.
 */
export function decodeLLPIN(llpin) {
  const [letterPrefix, serialDigits] = llpin.split('-');

  return {
    entityType: 'Limited Liability Partnership',
    listingStatus: 'Not applicable',
    industryCode: 'Not encoded in LLPIN',
    state: 'Not encoded in LLPIN',
    stateNote: null,
    incorporationYear: 'Not encoded in LLPIN',
    companyType: 'Not applicable',
    registrationNumber: serialDigits
      ? `${serialDigits} (prefix: ${letterPrefix})`
      : 'Not applicable',
  };
}
