import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildResultsCsv, escapeCsvCell } from './csvExport.js';
import { validateBatch } from './validators.js';

describe('CSV export utility', () => {
  it('neutralizes formula-injection prefixes and escapes RFC 4180 characters', () => {
    assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
    assert.equal(escapeCsvCell('+CMD|calc'), "'+CMD|calc");
    assert.equal(escapeCsvCell('-1+1'), "'-1+1");
    assert.equal(escapeCsvCell('@evil'), "'@evil");
    assert.equal(escapeCsvCell('\t=1+1'), "'\t=1+1");
    assert.equal(escapeCsvCell('a,b'), '"a,b"');
    assert.equal(escapeCsvCell('say "hi"'), '"say ""hi"""');
    assert.equal(escapeCsvCell('=1,2'), '"\'=1,2"');
    assert.equal(escapeCsvCell('019786'), '019786');
    assert.equal(escapeCsvCell('AAA-1234'), 'AAA-1234');
  });

  it('exports all batch entries with UTF-8 BOM, headers, statuses, and preserved leading zeros', () => {
    const batch = validateBatch(
      [
        'L17110MH1973PLC019786',
        'U72900TS2020PTC123456',
        'AAA-1234',
        '=HYPERLINK("https://example.com")',
      ].join('\n'),
      { currentYear: 2026 }
    );

    const csv = buildResultsCsv(batch.results);
    assert.ok(csv.startsWith('\uFEFF'), 'CSV should start with UTF-8 BOM');

    const lines = csv.slice(1).split('\r\n');
    assert.equal(lines.length, 5); // 1 header + 4 rows
    assert.match(lines[0], /^Line Number,Original Input,Normalized Value/);
    assert.match(lines[1], /Valid Format/);
    assert.match(lines[1], /,019786,/);
    assert.match(lines[2], /Valid Format \(Warning\)/);
    assert.match(lines[3], /Limited Liability Partnership/);
    assert.match(lines[4], /"'=HYPERLINK\(""https:\/\/example\.com""\)"/);
  });
});
