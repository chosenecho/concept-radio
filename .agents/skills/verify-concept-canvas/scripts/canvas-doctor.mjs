#!/usr/bin/env node
/**
 * Read-only doctor for concept-radio Canvas dynamic diagrams.
 * Usage: node .agents/skills/verify-concept-canvas/scripts/canvas-doctor.mjs [--url http://127.0.0.1:5199]
 */
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const urlIdx = args.indexOf('--url');
const targetUrl = urlIdx !== -1 ? args[urlIdx + 1] : null;

const report = {
  timestamp: new Date().toISOString(),
  url: targetUrl,
  checks: [],
  ok: true,
};

function runCmd(name, command) {
  const res = spawnSync(command, {
    shell: true,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const passed = res.status === 0;
  if (!passed) report.ok = false;
  report.checks.push({
    name,
    passed,
    exitCode: res.status ?? -1,
    summary: (res.stdout || res.stderr || '').trim().split(/\r?\n/).slice(-5).join('\n'),
  });
}

async function checkUrl(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const text = await res.text();
    const hasTitle = text.includes('概念电台');
    const passed = res.ok && hasTitle;
    if (!passed) report.ok = false;
    report.checks.push({
      name: 'dev-server-health',
      passed,
      status: res.status,
      hasAppTitle: hasTitle,
    });
  } catch (err) {
    report.ok = false;
    report.checks.push({
      name: 'dev-server-health',
      passed: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

if (targetUrl) {
  await checkUrl(targetUrl);
}

// The root tsconfig only lists project references. Both referenced projects use noEmit.
runCmd('typescript', 'npx tsc -b');
runCmd('oxlint-dynamic', 'npx oxlint src/components/dynamic');
runCmd('vitest-canvas-geometry', 'npx vitest run tests/web/invariants.test.ts --exclude "**/.vitest/**" -t "Renderer Coverage Bijection Proofs|Canvas Geometry"');

console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
