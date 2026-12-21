const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { escapeCsvCell, exportCidrsToCsv } = require('../src/export');

describe('exportCidrsToCsv', () => {
  it('exports valid header and subnet rows', () => {
    const csv = exportCidrsToCsv(['192.168.1.0/24', '10.0.0.0/30']);
    const lines = csv.split('\n');
    assert.equal(lines.length, 3);
    assert.ok(lines[1].startsWith('192.168.1.0/24,24,255.255.255.0'));
    assert.ok(lines[2].endsWith(',4,2'));
  });

  it('neutralizes CSV formula prefixes and quotes commas', () => {
    assert.equal(escapeCsvCell('=CMD()'), "'=CMD()");
    assert.equal(escapeCsvCell('a,b'), '"a,b"');
  });
});
