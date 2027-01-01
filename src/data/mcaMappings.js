/**
 * Reference mappings for Indian Corporate Identification Number (CIN) decoding.
 *
 * All lookup objects use a null prototype and Object.freeze() to avoid
 * accidental prototype property collisions or runtime mutation.
 *
 * Sources & evidence boundaries are documented in README.md.
 * Vehicle registration codes and tax/TIN codes are NOT treated as proof of valid
 * MCA CIN codes.
 */

// Helper to create an immutable null-prototype dictionary safely.
function createFrozenMap(entries) {
  return Object.freeze(Object.assign(Object.create(null), entries));
}

// Helper for safe own-property lookup.
export function getMapEntry(map, key) {
  return Object.hasOwn(map, key) ? map[key] : undefined;
}

/**
 * Documented minimum incorporation year assumption (NOT an officially published MCA rule).
 * Chosen based on India's first statutory company legislation: Joint Stock Companies Act, 1850.
 * Digitized MCA master records commonly begin around 1857 (e.g., U74999RJ1857PLC000649).
 */
export const MIN_INCORPORATION_YEAR = 1850;

export const LISTING_STATUS_MAP = createFrozenMap({
  L: 'Listed',
  U: 'Unlisted',
});

/**
 * Verified 2-letter State / Union Territory / RoC jurisdiction codes (CIN characters 7–8).
 * Codes marked with a note carry confirmed historical or sub-jurisdiction context.
 */
export const STATE_CODE_MAP = createFrozenMap({
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: {
    name: 'Chhattisgarh',
    note: 'Primary MCA CIN code for RoC-Chhattisgarh (Bilaspur).',
  },
  DN: {
    name: 'Dadra and Nagar Haveli',
    note: 'Continues to appear in MCA CINs after the 2020 UT merger with Daman and Diu (e.g., U40101DN2022PLC005707).',
  },
  DD: {
    name: 'Daman and Diu',
    note: 'Used in MCA CINs for Daman and Diu alongside DN under the merged Union Territory.',
  },
  DL: { name: 'Delhi' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HR: { name: 'Haryana' },
  HP: { name: 'Himachal Pradesh' },
  JK: { name: 'Jammu and Kashmir' },
  JH: { name: 'Jharkhand' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LH: {
    name: 'Ladakh',
    note: 'Verified MCA CIN code used for Ladakh registrations (e.g., U52599LH2021PTC011275).',
  },
  LD: { name: 'Lakshadweep' },
  MP: { name: 'Madhya Pradesh' },
  MH: { name: 'Maharashtra' },
  PN: {
    name: 'Maharashtra (RoC Pune)',
    note: 'Verified sub-jurisdiction RoC code used for Pune registrations (e.g., U67190PN2021PTC206097).',
  },
  MN: { name: 'Manipur' },
  ML: { name: 'Meghalaya' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OD: {
    name: 'Odisha',
    note: 'Verified updated MCA CIN code matching the official Odisha spelling (e.g., U20224OD2023PTC043308).',
  },
  OR: {
    name: 'Odisha',
    note: 'Verified historical MCA CIN code (Orissa); still appears on existing records (e.g., U22100OR2015PTC018883).',
  },
  PY: { name: 'Puducherry' },
  PB: { name: 'Punjab' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TN: { name: 'Tamil Nadu' },
  TZ: {
    name: 'Tamil Nadu (RoC Coimbatore)',
    note: 'Verified sub-jurisdiction RoC code used for Coimbatore registrations (e.g., U74999TZ2010PTC016317).',
  },
  TG: {
    name: 'Telangana',
    note: 'Primary MCA CIN code adopted after the June 2014 bifurcation from Andhra Pradesh (e.g., U72200TG2020PTC145448).',
  },
  TR: { name: 'Tripura' },
  UP: { name: 'Uttar Pradesh' },
  UR: {
    name: 'Uttarakhand',
    note: 'Primary MCA CIN code observed on RoC-Uttarakhand records (e.g., U40109UR2001SGC025867).',
  },
  WB: { name: 'West Bengal' },
});

/**
 * Unverified state/UT abbreviations that appear in some secondary guides, vehicle
 * registration plates, or legacy naming systems, but were NOT confirmed in real
 * MCA CIN records during review. Kept separate from confirmed invalid codes so
 * users receive a clear warning instead of a false pass or false hard error.
 */
export const UNVERIFIED_STATE_CODE_MAP = createFrozenMap({
  TS: {
    name: 'Telangana (unverified CIN code)',
    note: 'TS was the 2014–2024 vehicle registration prefix. Verified MCA CINs for Telangana use TG — confirm manually on mca.gov.in.',
  },
  CG: {
    name: 'Chhattisgarh (unverified CIN code)',
    note: 'CG is commonly a vehicle/ISO abbreviation. Verified MCA CINs for RoC-Chhattisgarh use CT — confirm manually on mca.gov.in.',
  },
  UT: {
    name: 'Uttarakhand (unverified CIN code)',
    note: 'UT appears in some secondary lists, but verified RoC-Uttarakhand CINs predominantly use UR — confirm manually on mca.gov.in.',
  },
  UA: {
    name: 'Uttarakhand / Uttaranchal (unverified CIN code)',
    note: 'UA is a former Uttaranchal / RTO abbreviation; no verified MCA CIN was confirmed during review — confirm manually on mca.gov.in.',
  },
  LA: {
    name: 'Ladakh (unverified CIN code)',
    note: 'LA is a vehicle/ISO abbreviation. Verified MCA CINs for Ladakh use LH — confirm manually on mca.gov.in.',
  },
});

/**
 * Verified 3-letter Company Type / Ownership Classification codes (CIN characters 13–15).
 */
export const COMPANY_TYPE_MAP = createFrozenMap({
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  NPL: 'Not-for-Profit License Company (Section 8)',
  FLC: 'Financial Lease Company (Public)',
  FTC: 'Subsidiary of a Foreign Company',
  ULL: 'Public Company with Unlimited Liability',
  ULT: 'Private Company with Unlimited Liability',
  GAP: 'General Association (Public)',
  GAT: 'General Association (Private)',
});
