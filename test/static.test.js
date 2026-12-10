const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

test('every element id used in app.js exists in index.html', () => {
  const js = fs.readFileSync('app.js', 'utf8');
  const html = fs.readFileSync('index.html', 'utf8');
  const ids = new Set([...js.matchAll(/\$\('([\w-]+)'\)/g)].map((m) => m[1]));
  const missing = [...ids].filter((id) => !html.includes(`id="${id}"`));
  assert.deepStrictEqual(missing, []);
});

test('index.html loads scripts in the right order', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const order = ['config.js', 'utils.js', 'app.js'].map((f) => html.indexOf(`src="${f}"`));
  assert.ok(order.every((i) => i > -1), 'missing script tag');
  assert.deepStrictEqual([...order].sort((a, b) => a - b), order);
});

test('no plaintext passwords committed', () => {
  const files = fs.readdirSync('.').filter((f) => /\.(md|txt|js|html|sql)$/.test(f));
  for (const f of files) {
    const t = fs.readFileSync(f, 'utf8');
    assert.ok(!/password\s*(\([^)]*\))?\s*[:=]\s*[A-Za-z0-9]{4,}/i.test(t), `possible password in ${f}`);
  }
});

test('RLS migration never uses "with check (true)" on write tables', () => {
  const sql = fs.readFileSync('supabase/migrations/002_security_and_features.sql', 'utf8');
  assert.ok(!/with check \(true\)/i.test(sql));
});
