'use strict';
// Captures execution evidence without exposing environment values. No production writes.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
require('dotenv').config({ quiet: true });
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'defense', 'results');
fs.mkdirSync(out, { recursive: true });
const secrets = [];
for (const file of ['.env', '.env.deploy']) {
  if (!fs.existsSync(path.join(root, file))) continue;
  const values = require('dotenv').parse(fs.readFileSync(path.join(root, file)));
  for (const [key, value] of Object.entries(values)) if (/SECRET|PASSWORD|API_KEY|DB_HOST|DATABASE_HOST|DB_USER|DATABASE_USER/.test(key) && value.length >= 4) secrets.push(value);
}
const sanitize = value => secrets.reduce((s, secret) => s.split(secret).join('[REDACTED]'), value);
const files = fs.readdirSync(path.join(root, 'tests')).filter(x => x.endsWith('.test.js')).map(x => 'tests/' + x);
const tasks = {
  syntax: [process.execPath, ['scripts/check.js']],
  unit: [process.execPath, ['--test', '--experimental-test-coverage', '--test-coverage-include=src/**', ...files]],
  integration: [process.execPath, ['--test', '--test-concurrency=1', ...files]],
  browser: [process.execPath, ['scripts/browser-qa.js']],
  workflow: [process.execPath, ['scripts/workflow-qa.js']],
  deployment: [process.execPath, ['scripts/check-deployment.js', '--env=.env.deploy']],
  build: [process.execPath, ['scripts/defense-build.js']],
  audit: [process.execPath, [path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),'audit','--omit=dev','--json']]
};
async function run(name) {
  const task = tasks[name]; if (!task) throw new Error('Unknown evidence task: ' + name);
  const env = { ...process.env, TEST_DB: name === 'integration' ? '1' : '0' };
  if (['integration','workflow'].includes(name)) {
    if (!['localhost','127.0.0.1','::1'].includes(env.DB_HOST || '127.0.0.1')) throw new Error('Database evidence tests require a local MySQL server.');
    // Empty values also prevent dotenv from restoring provider aliases over fixture DB names.
    for (const key of ['DATABASE_HOST','DATABASE_PORT','DATABASE_USER','DATABASE_PASSWORD','DATABASE_NAME']) env[key] = '';
    env.NODE_ENV = 'test';
  }
  const started = new Date().toISOString();
  console.log('Running ' + name + ' evidence...');
  const result = await new Promise((resolve, reject) => {
    const child = spawn(task[0], task[1], { cwd: root, env, windowsHide: true });
    let stdout = '', stderr = '';
    child.stdout.on('data', b => { stdout += b; }); child.stderr.on('data', b => { stderr += b; });
    child.on('error', reject); child.on('close', (code, signal) => resolve({ code, signal, stdout, stderr }));
  });
  const log = sanitize(result.stdout + (result.stderr ? '\nSTDERR:\n' + result.stderr : ''));
  fs.writeFileSync(path.join(out, name + '.txt'), log);
  const counters = {};
  for (const key of ['tests','suites','pass','fail','cancelled','skipped','todo']) {
    const matches = [...result.stdout.matchAll(new RegExp('^# ' + key + ' (\\d+)$', 'gm'))];
    if (matches.length) counters[key] = Number(matches.at(-1)[1]);
  }
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify({ task:name, command:'node ' + task[1].join(' '), started, finished:new Date().toISOString(), exitCode:result.code, signal:result.signal, counters, log:name+'.txt', scope:name==='integration'?'Disposable local databases; application records not modified':name==='deployment'?'Read-only configured production database preflight':'Local verification' }, null, 2));
  console.log(name + ': exit ' + result.code + (Object.keys(counters).length ? ' ' + JSON.stringify(counters) : ''));
  if (result.code !== 0) process.exitCode = 1;
}
(async()=>{for (const name of process.argv.slice(2).length ? process.argv.slice(2) : ['syntax','unit','integration','browser','workflow']) await run(name);})().catch(error=>{console.error(sanitize(error.message));process.exitCode=1;});
