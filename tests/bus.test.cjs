const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

test('The homepage links to the bus guide once', () => {
  const html = fs.readFileSync(path.join(root, 'docs/index.html'), 'utf8');
  assert.equal(html.match(/href="\/bus\/"/g)?.length, 1);
});

for (const lang of ['ru', 'lt', 'en', 'pl', 'uk']) {
  test('Bus guide and ordered carousel survive clean builds: ' + lang, () => {
    const page = (lang === 'ru' ? 'index' : lang) + '.html';
    const prefix = lang === 'ru' ? '' : lang.toUpperCase() + '-';
    const images = [1, 2, 3].map(i => 'Bukiskis-' + prefix + '0' + i + '.webp');
    const html = fs.readFileSync(path.join(root, 'docs/bus', page), 'utf8');
    assert.ok(html.includes('<html lang="' + lang + '">'));
    assert.deepEqual(Array.from(html.matchAll(/<img [^>]*src="([^"]+)"/g), m => m[1]), images);
    for (const file of [page, ...images]) {
      const original = fs.readFileSync(path.join(root, 'src/bus', file));
      assert.ok(original.length > 0);
      assert.ok(fs.readFileSync(path.join(root, 'docs/bus', file)).equals(original), file);
    }
  });
}
