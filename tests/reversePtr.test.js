const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ipToReversePtr, cidrToReverseZone, generatePtrRecords } = require('../src/reversePtr');

describe('Reverse-DNS PTR generator', () => {
  it('formats IPv4 PTR names and reverse zone names', () => {
    assert.equal(ipToReversePtr('192.0.2.42'), '42.2.0.192.in-addr.arpa.');
    assert.equal(cidrToReverseZone('10.20.0.0/16'), '20.10.in-addr.arpa.');
    assert.equal(cidrToReverseZone('192.0.2.0/24'), '2.0.192.in-addr.arpa.');
    assert.equal(cidrToReverseZone('192.0.2.128/26'), '128-26.2.0.192.in-addr.arpa.');
  });

  it('generates bounded PTR records and flags truncation', () => {
    const out = generatePtrRecords('192.0.2.0/24', { maxRecords: 3, hostnamePrefix: 'web_node!' });
    assert.equal(out.records.length, 3);
    assert.equal(out.truncated, true);
    assert.equal(out.records[0].ip, '192.0.2.1');
    assert.equal(out.records[0].hostname, 'webnode-192-0-2-1.local.');
  });
});
