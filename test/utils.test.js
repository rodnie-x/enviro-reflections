const test = require('node:test');
const assert = require('node:assert');
const { escapeHtml, safeUrl, parseTags, isValidEmail, safeFileName } = require('../utils.js');

test('escapeHtml neutralises markup and quotes', () => {
  assert.strictEqual(escapeHtml('<img onerror="x">\''), '&lt;img onerror=&quot;x&quot;&gt;&#39;');
  assert.strictEqual(escapeHtml(null), '');
});
test('safeUrl allows only http(s)', () => {
  assert.ok(safeUrl('https://example.com/a'));
  assert.strictEqual(safeUrl('javascript:alert(1)'), null);
  assert.strictEqual(safeUrl('data:text/html,hi'), null);
  assert.strictEqual(safeUrl('not a url'), null);
});
test('parseTags trims, dedupes and caps at 10', () => {
  assert.deepStrictEqual(parseTags(' Week 1, Pollution ,Week 1,,'), ['Week 1', 'Pollution']);
  assert.strictEqual(parseTags('1,2,3,4,5,6,7,8,9,10,11,12').length, 10);
});
test('isValidEmail', () => {
  assert.ok(isValidEmail('a@b.co'));
  assert.ok(!isValidEmail('a@b'));
  assert.ok(!isValidEmail(''));
});
test('safeFileName strips path tricks', () => {
  assert.strictEqual(safeFileName('../my file?.png'), '.._my_file_.png');
});
