import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseInputLines,
  validateBatch,
  validateIdentifier,
} from './validators.js';
import {
  COMPANY_TYPE_MAP,
  STATE_CODE_MAP,
  UNVERIFIED_STATE_CODE_MAP,
} from '../data/mcaMappings.js';

const TEST_YEAR = 2026;
const OPTS = { currentYear: TEST_YEAR };

describe('CIN validation and decoding', () => {
  it('accepts a valid listed CIN and decodes every segment', () => {
    const res = validateIdentifier('L17110MH1973PLC019786', OPTS);

    assert.equal(res.isValid, true);
    assert.equal(res.idType, 'CIN');
    assert.deepEqual(res.errors, []);
    assert.deepEqual(res.warnings, []);
    assert.equal(res.decoded.entityType, 'Company');
    assert.equal(res.decoded.listingStatus, 'Listed (L)');
    assert.equal(res.decoded.industryCode, '17110');
    assert.equal(res.decoded.state, 'Maharashtra (MH)');
    assert.equal(res.decoded.incorporationYear, '1973');
    assert.equal(res.decoded.companyType, 'Public Limited Company (PLC)');
    assert.equal(res.decoded.registrationNumber, '019786');
  });

  it('supports every documented company type code', () => {
    const requiredCodes = [
      'PLC',
      'PTC',
      'OPC',
      'GOI',
      'SGC',
      'NPL',
      'FLC',
      'FTC',
      'ULL',
      'ULT',
      'GAP',
      'GAT',
    ];

    for (const code of requiredCodes) {
      assert.ok(Object.hasOwn(COMPANY_TYPE_MAP, code), `Missing company type code ${code}`);
      const cin = `U72900KA2018${code}082144`;
      const res = validateIdentifier(cin, OPTS);
      assert.equal(res.isValid, true, `Expected ${cin} to be valid`);
      assert.ok(res.decoded.companyType.includes(code));
    }
  });

  it('accepts verified MCA state/UT/RoC codes with accurate notes and no warnings', () => {
    const verifiedCodes = ['TG', 'UR', 'CT', 'LH', 'OR', 'OD', 'DN', 'DD', 'PN', 'TZ'];

    for (const state of verifiedCodes) {
      assert.ok(Object.hasOwn(STATE_CODE_MAP, state), `Missing verified code ${state}`);
      const cin = `U72900${state}2019PTC123456`;
      const res = validateIdentifier(cin, OPTS);
      assert.equal(res.isValid, true, `Expected ${cin} to be valid`);
      assert.deepEqual(res.warnings, [], `Unexpected warning for verified code ${state}`);
      assert.ok(res.decoded.state.includes(`(${state})`));
    }

    // Regression checks for corrected descriptions
    assert.match(STATE_CODE_MAP.TG.note, /2014/);
    assert.match(STATE_CODE_MAP.UR.note, /^Primary MCA CIN code/i);
    assert.match(STATE_CODE_MAP.DN.note, /2020|merged|continues/i);
    assert.doesNotMatch(STATE_CODE_MAP.DN.note, /^Historical territory code/);
  });

  it('distinguishes unverified state codes (TS, CG, UT, UA, LA) with warnings instead of silent pass', () => {
    const unverifiedCodes = ['TS', 'CG', 'UT', 'UA', 'LA'];

    for (const state of unverifiedCodes) {
      assert.ok(
        UNVERIFIED_STATE_CODE_MAP && Object.hasOwn(UNVERIFIED_STATE_CODE_MAP, state),
        `Expected ${state} in UNVERIFIED_STATE_CODE_MAP`
      );
      const cin = `U72900${state}2020PTC123456`;
      const res = validateIdentifier(cin, OPTS);
      assert.equal(res.isValid, true, `${state} should remain distinguishable from confirmed invalid`);
      assert.ok(res.warnings.length > 0, `Expected warning for unverified state code ${state}`);
      assert.match(res.warnings.join(' '), /unverified/i);
      assert.match(res.decoded.state, /unverified/i);
    }
  });

  it('accepts historical incorporation years and rejects impossible years', () => {
    assert.equal(validateIdentifier('U17110WB1850PLC000001', OPTS).isValid, true);
    assert.equal(validateIdentifier('U74999RJ1857PLC000649', OPTS).isValid, true);

    const tooEarly = validateIdentifier('U17110MH1849PLC000003', OPTS);
    assert.equal(tooEarly.isValid, false);
    assert.match(tooEarly.errors[0], /earlier than 1850/i);
    assert.match(tooEarly.decoded.incorporationYear, /^Invalid \(1849\)$/);

    const zeroYear = validateIdentifier('U17110MH0000PLC000003', OPTS);
    assert.equal(zeroYear.isValid, false);
    assert.match(zeroYear.errors[0], /earlier than 1850/i);
    assert.match(zeroYear.decoded.incorporationYear, /^Invalid \(0000\)$/);
  });

  it('accepts the current year and rejects future years while clearly marking invalid year', () => {
    assert.equal(
      validateIdentifier(`U72900DL${TEST_YEAR}PTC000123`, OPTS).isValid,
      true
    );

    const future = validateIdentifier('U72900DL2099PTC000123', OPTS);
    assert.equal(future.isValid, false);
    assert.match(future.errors[0], /future/i);
    assert.match(future.decoded.incorporationYear, /^Invalid \(2099\)$/);

    const alphaYear = validateIdentifier('L17110MH12ABPLC019786', OPTS);
    assert.equal(alphaYear.isValid, false);
    assert.match(alphaYear.decoded.incorporationYear, /^Invalid \(12AB\)$/);
  });

  it('rejects unknown state codes and unknown company type codes', () => {
    const badState = validateIdentifier('U72900ZZ2015PTC082144', OPTS);
    assert.equal(badState.isValid, false);
    assert.match(badState.errors.join(' '), /Unrecognized state/i);

    const badType = validateIdentifier('U72900KA2015XYZ082144', OPTS);
    assert.equal(badType.isValid, false);
    assert.match(badType.errors.join(' '), /Unrecognized MCA company type/i);
  });

  it('reports every invalid segment simultaneously for a 21-char CIN', () => {
    const allBad21 = validateIdentifier('X12A45ZZ2099XYZ12345A', OPTS);
    assert.equal(allBad21.isValid, false);
    assert.equal(allBad21.errors.length, 6);
  });

  it('flags CINs with wrong length, internal spaces, or hyphens', () => {
    const tooShort = validateIdentifier('L17110MH1973PLC01978', OPTS);
    assert.equal(tooShort.isValid, false);
    assert.match(tooShort.errors[0], /Invalid length \(20\)/);

    const withSpace = validateIdentifier('L17110 MH1973PLC019786', OPTS);
    assert.equal(withSpace.isValid, false);
    assert.ok(withSpace.errors.some((e) => /internal spaces|whitespace/i.test(e)));

    const withHyphen = validateIdentifier('L17110-MH1973PLC01978', OPTS);
    assert.equal(withHyphen.isValid, false);
    assert.equal(withHyphen.idType, 'CIN');
    assert.ok(withHyphen.errors.some((e) => /only English letters/i.test(e)));
  });

  it('warns on all-zero CIN registration number (000000)', () => {
    const zeroReg = validateIdentifier('U72900KA2015PLC000000', OPTS);
    assert.equal(zeroReg.isValid, true);
    assert.ok(zeroReg.warnings.length > 0);
    assert.match(zeroReg.warnings.join(' '), /000000/);
  });
});

describe('LLPIN validation and decoding', () => {
  it('accepts a valid LLPIN and marks unencoded fields honestly', () => {
    const res = validateIdentifier('AAA-1234', OPTS);

    assert.equal(res.isValid, true);
    assert.equal(res.idType, 'LLPIN');
    assert.deepEqual(res.errors, []);
    assert.deepEqual(res.warnings, []);
    assert.equal(res.decoded.entityType, 'Limited Liability Partnership');
    assert.equal(res.decoded.listingStatus, 'Not applicable');
    assert.equal(res.decoded.companyType, 'Not applicable');
    assert.equal(res.decoded.state, 'Not encoded in LLPIN');
    assert.equal(res.decoded.incorporationYear, 'Not encoded in LLPIN');
    assert.equal(res.decoded.industryCode, 'Not encoded in LLPIN');
    assert.equal(res.decoded.registrationNumber, '1234 (prefix: AAA)');
  });

  it('warns on all-zero LLPIN serial digits (AAA-0000)', () => {
    const res = validateIdentifier('AAA-0000', OPTS);
    assert.equal(res.isValid, true);
    assert.ok(res.warnings.length > 0);
    assert.match(res.warnings.join(' '), /0000/);
  });

  it('rejects malformed LLPINs with targeted segment errors including internal spaces', () => {
    const cases = [
      { input: 'AAA1234', match: /hyphen/i },
      { input: 'AAA_1234', match: /hyphen.*not an underscore/i },
      { input: 'AA-1234', match: /prefix/i },
      { input: 'AAAA-1234', match: /prefix/i },
      { input: 'A1A-1234', match: /prefix/i },
      { input: 'AAA-123', match: /suffix/i },
      { input: 'AAA-12345', match: /suffix/i },
      { input: 'AAA-12B4', match: /suffix/i },
      { input: 'AA-A-1234', match: /only one hyphen/i },
      { input: 'AAA - 1234', match: /internal spaces|whitespace/i },
    ];

    for (const { input, match } of cases) {
      const res = validateIdentifier(input, OPTS);
      assert.equal(res.isValid, false, `Expected ${input} to be invalid`);
      assert.ok(
        res.errors.some((e) => match.test(e)),
        `Expected error matching ${match} for "${input}", got: ${res.errors.join('; ')}`
      );
    }
  });
});

describe('Regression tests for confirmed bugs', () => {
  it('rejects 20-character Unicode ligature/sharp-s inputs before uppercasing', () => {
    const ligatureCin = 'U72900KA2015\uFB02C082144'; // raw length 20; ﬂ uppercases to FL
    const resLig = validateIdentifier(ligatureCin, OPTS);
    assert.equal(resLig.isValid, false);
    assert.ok(resLig.errors.some((e) => /non-ASCII/i.test(e)));
    assert.ok(resLig.errors.some((e) => /length \(20\)/i.test(e)));

    const sharpSCin = 'U72900\u00DF2015PTC082144'; // raw length 20; ß uppercases to SS
    const resSharp = validateIdentifier(sharpSCin, OPTS);
    assert.equal(resSharp.isValid, false);
    assert.ok(resSharp.errors.some((e) => /non-ASCII/i.test(e)));
  });

  it('classifies unrelated text, numbers, and punctuation-only strings as Unrecognized with no decoded details', () => {
    const junk = ['HELLO', '12345', '-', '---', '---------------------', '!!!'];

    for (const input of junk) {
      const res = validateIdentifier(input, OPTS);
      assert.equal(res.isValid, false, `Expected "${input}" to be invalid`);
      assert.equal(res.idType, 'Unrecognized', `Expected "${input}" to be Unrecognized`);
      assert.equal(res.decoded, null, `Expected decoded to be null for "${input}"`);
    }
  });

  it('splits on CR and Unicode line separators and flags hidden/zero-width characters', () => {
    assert.equal(parseInputLines('AAA-1234\rAAB-5678').length, 2);
    assert.equal(parseInputLines('AAA-1234\u2028AAB-5678').length, 2);
    assert.equal(parseInputLines('AAA-1234\u2029AAB-5678').length, 2);

    const hiddenCin = validateIdentifier('L17110MH1973PLC019786\u200B', OPTS);
    assert.equal(hiddenCin.isValid, false);
    assert.ok(hiddenCin.errors.some((e) => /hidden|invisible|zero-width/i.test(e)));

    const hiddenOnlyLine = validateBatch('\u200B', OPTS);
    assert.equal(hiddenOnlyLine.summary.total, 1);
    assert.equal(hiddenOnlyLine.summary.invalid, 1);
    assert.ok(
      hiddenOnlyLine.results[0].errors.some((e) => /hidden|invisible|zero-width/i.test(e))
    );
  });

  it('uses null-prototype frozen mapping objects to eliminate inherited key collisions', () => {
    assert.equal(Object.getPrototypeOf(STATE_CODE_MAP), null);
    assert.equal(Object.getPrototypeOf(COMPANY_TYPE_MAP), null);
    assert.equal(Object.isFrozen(STATE_CODE_MAP), true);
    assert.equal(Object.isFrozen(COMPANY_TYPE_MAP), true);
  });

  it('always returns errors and warnings arrays on every validator code path', () => {
    const inputs = [
      '',
      '\u200B',
      'L17110MH1973PLC019786',
      'U72900TS2020PTC123456',
      'U72900KA2015PLC000000',
      'L17110MH1973PLC01978',
      'U72900KA2015\uFB02C082144',
      'X12A45ZZ2099XYZ12345A',
      'AAA-1234',
      'AAA-0000',
      'AAA1234',
      'AAA - 1234',
      'HELLO',
      '12345',
      '-',
    ];

    for (const input of inputs) {
      const res = validateIdentifier(input, OPTS);
      assert.ok(Array.isArray(res.errors), `errors missing for "${input}"`);
      assert.ok(Array.isArray(res.warnings), `warnings missing for "${input}"`);
    }
  });
});

describe('Batch parsing, normalization, duplicates, and performance', () => {
  it('trims whitespace, uppercases lowercase inputs, ignores blanks, and preserves original line numbers', () => {
    const text = [
      '',
      '  l17110mh1973plc019786  ',
      '   ',
      'aaa-1234',
      'INVALID-99',
      '  AAA-1234 ',
      'L17110MH1973PLC019786',
    ].join('\n');

    const parsed = parseInputLines(text);
    assert.equal(parsed.length, 5);
    assert.deepEqual(
      parsed.map((p) => p.lineNumber),
      [2, 4, 5, 6, 7]
    );

    const { results, summary } = validateBatch(text, OPTS);
    assert.equal(summary.total, 5);
    assert.equal(summary.valid, 4);
    assert.equal(summary.invalid, 1);
    assert.equal(summary.duplicates, 2);
    assert.equal(summary.warnings, 0);

    // Lowercase normalization tracked
    assert.equal(results[0].normalized, 'L17110MH1973PLC019786');
    assert.equal(results[0].wasNormalized, true);
    assert.equal(results[0].isDuplicate, false);

    assert.equal(results[1].normalized, 'AAA-1234');
    assert.equal(results[1].wasNormalized, true);
    assert.equal(results[1].isDuplicate, false);

    // Invalid row does not halt processing
    assert.equal(results[2].lineNumber, 5);
    assert.equal(results[2].isValid, false);

    // Duplicates are flagged consistently with reference to first occurrence
    assert.equal(results[3].lineNumber, 6);
    assert.equal(results[3].isValid, true);
    assert.equal(results[3].isDuplicate, true);
    assert.equal(results[3].duplicateOfLine, 4);

    assert.equal(results[4].lineNumber, 7);
    assert.equal(results[4].isValid, true);
    assert.equal(results[4].isDuplicate, true);
    assert.equal(results[4].duplicateOfLine, 2);
  });

  it('handles very long inputs quickly while preserving original length', () => {
    const lines = [];
    for (let i = 0; i < 2000; i += 1) {
      lines.push(i % 2 === 0 ? 'U72900KA2015PTC082144' : 'AAB-5678');
    }

    const start = performance.now();
    const { summary } = validateBatch(lines.join('\n'), OPTS);
    const elapsedMs = performance.now() - start;

    assert.equal(summary.total, 2000);
    assert.equal(summary.valid, 2000);
    assert.equal(summary.invalid, 0);
    assert.equal(summary.duplicates, 1998);
    assert.ok(elapsedMs < 500, `Expected < 500ms, took ${elapsedMs.toFixed(1)}ms`);

    const huge = validateIdentifier('A'.repeat(100000), OPTS);
    assert.equal(huge.isValid, false);
    assert.equal(huge.normalized.length, 100000);
    assert.match(huge.errors[0], /100000|100,000/);
  });
});
