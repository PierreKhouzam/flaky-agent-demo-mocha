# flaky-agent-demo-mocha

Demo repository for [FLAKY-AGENT](https://github.com/PierreKhouzam/FLAKY-AGENT) showcasing **port conflict and environment variable** flakiness patterns with Mocha.

## Test suite

| Test | Type | Pattern |
|------|------|---------|
| validates API secret from environment | Broken | REQUIRED_SECRET env var always absent |
| primary API server binds to available port | Flaky | Random port from 10-port pool → collisions |
| metrics server binds to available port | Flaky | Same pool as above → collision likely |
| calculates checksum correctly | Stable | Pure computation |
| parses ISO date string | Stable | Deterministic date parsing |

## Run

```bash
npm install
npm test
# Produces reports/test-results.json
```
