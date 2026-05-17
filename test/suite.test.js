'use strict';

// Demo: port conflict and env variable flakiness patterns for FLAKY-AGENT
const http = require('http');
const assert = require('assert');

function pickPort() {
  // Only 10 ports → high collision probability when 2+ tests run concurrently
  return 40000 + Math.floor(Math.random() * 10);
}

function tryBind(port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer();
    server.listen(port, () => server.close(() => resolve(port)));
    server.on('error', reject);
  });
}

// BROKEN: REQUIRED_SECRET env var is never set in CI
describe('API authentication', function () {
  it('validates API secret from environment', function () {
    const secret = process.env.REQUIRED_SECRET;
    assert.ok(secret, 'REQUIRED_SECRET env var must be set');
    assert.match(secret, /^sk-[a-z0-9]{32}$/, 'secret must match expected format');
  });
});

// FLAKY: 10-port pool shared between 2 tests → ~10% collision per test, higher combined
describe('HTTP server binding', function () {
  it('primary API server binds to available port', async function () {
    const port = pickPort();
    await tryBind(port);
  });

  it('metrics server binds to available port', async function () {
    const port = pickPort();
    await tryBind(port);
  });
});

// STABLE
describe('Data processing', function () {
  it('calculates checksum correctly', function () {
    function checksum(s) {
      return s.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    }
    assert.strictEqual(checksum('hello'), 532);
  });

  it('parses ISO date string', function () {
    const date = new Date('2024-01-15T10:30:00.000Z');
    assert.strictEqual(date.getUTCFullYear(), 2024);
    assert.strictEqual(date.getUTCMonth(), 0);
    assert.strictEqual(date.getUTCDate(), 15);
  });
});
