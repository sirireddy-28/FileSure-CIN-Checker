import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { validateBatch } from '../utils/validators.js';

let viteServer;
let ResultsSection;

// Load ResultsSection.jsx through Vite's SSR loader (already installed in devDependencies)
// so we can run real React component rendering tests with zero extra dependencies.
before(async () => {
  viteServer = await createServer({
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });
  const mod = await viteServer.ssrLoadModule('/src/components/ResultsSection.jsx');
  ResultsSection = mod.default;
});

after(async () => {
  await viteServer?.close();
});

describe('ResultsSection rendering regression tests', () => {
  it('does not crash when stale/legacy result objects omit warnings or errors arrays', () => {
    const staleResults = [
      {
        lineNumber: 1,
        normalized: 'L17110MH1973PLC019786',
        idType: 'CIN',
        isValid: true,
        // Intentionally omit `warnings` and `errors` to simulate stale HMR state
        decoded: {
          entityType: 'Company',
          listingStatus: 'Listed (L)',
          state: 'Maharashtra (MH)',
          incorporationYear: '1973',
          companyType: 'Public Limited Company (PLC)',
          industryCode: '17110',
          registrationNumber: '019786',
          stateNote: null,
        },
      },
    ];

    const html = renderToStaticMarkup(
      React.createElement(ResultsSection, {
        results: staleResults,
        summary: { total: 1, valid: 1, warnings: 0, invalid: 0, duplicates: 0 },
        hasChecked: true,
      })
    );

    assert.match(html, /L17110MH1973PLC019786/);
    assert.match(html, /Valid Format/);
  });

  it('renders valid, warning, invalid, unrecognized, and truncated long entries cleanly', () => {
    const batch = validateBatch(
      [
        'L17110MH1973PLC019786',
        'U72900TS2020PTC123456',
        'U72900DL2099PTC000123',
        'AAA-1234',
        'AAA-0000',
        'HELLO',
        'A'.repeat(1000),
      ].join('\n'),
      { currentYear: 2026 }
    );

    const html = renderToStaticMarkup(
      React.createElement(ResultsSection, {
        results: batch.results,
        summary: batch.summary,
        hasChecked: true,
      })
    );

    assert.match(html, /Valid Format/);
    assert.match(html, /Valid · Warning/);
    assert.match(html, /Invalid Format/);
    assert.match(html, /Unrecognized/);
    assert.match(html, /Invalid \(2099\)/);
    assert.match(html, /Not encoded in LLPIN/);
    assert.match(html, /1,000 chars/);

    // Verify errors render BEFORE the segment breakdown for the invalid 2099 CIN
    const errPos = html.indexOf('Incorporation year cannot be in the future');
    const gridPos = html.indexOf('Segment breakdown (invalid segments are marked)');
    assert.ok(errPos > -1 && gridPos > -1 && errPos < gridPos);
  });
});
