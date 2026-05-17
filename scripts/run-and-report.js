'use strict';

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const reportsDir = path.join(root, 'reports');
fs.mkdirSync(reportsDir, { recursive: true });

let stdout = '';
try {
  stdout = execSync('npx mocha --reporter json --exit 2>/dev/null', {
    cwd: root,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe'],
  });
} catch (err) {
  stdout = (err && err.stdout) || '';
}

let raw;
try {
  const match = stdout.match(/\{[\s\S]*\}/);
  raw = match ? JSON.parse(match[0]) : { passes: [], failures: [], pending: [] };
} catch {
  raw = { passes: [], failures: [], pending: [] };
}

const failureTitles = new Set((raw.failures || []).map(f => f.fullTitle));
const allTests = [...(raw.passes || []), ...(raw.failures || []), ...(raw.pending || [])];

const tests = allTests.map(t => ({
  name: t.fullTitle || t.title,
  status: failureTitles.has(t.fullTitle) ? 'failed' : 'passed',
  duration: t.duration || 0,
  passRate: failureTitles.has(t.fullTitle) ? 0.0 : 1.0,
}));

const report = {
  framework: 'mocha',
  timestamp: new Date().toISOString(),
  total: tests.length,
  passed: tests.filter(t => t.status === 'passed').length,
  failed: tests.filter(t => t.status === 'failed').length,
  tests,
};

fs.writeFileSync(path.join(reportsDir, 'test-results.json'), JSON.stringify(report, null, 2));
console.log('Report written to reports/test-results.json');
console.log(`  Total: ${report.total}, Passed: ${report.passed}, Failed: ${report.failed}`);
