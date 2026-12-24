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
    assert.deepEqual(Array.from(html.matchAll(/<img [^>]*src="([^"]+)"/g), m => m[1]).filter(file => file.endsWith(".webp")), images);
    for (const file of [page, ...images]) {
      const original = fs.readFileSync(path.join(root, 'src/bus', file));
      assert.ok(original.length > 0);
      assert.ok(fs.readFileSync(path.join(root, 'docs/bus', file)).equals(original), file);
    }
  });
}
test('All Sunday route cards are delivered in the five languages', () => {
  for (const lang of ['RU','LT','EN','PL','UK']) {
    for(let i=1;i<=5;i++){
      const name='bus/cards/'+lang+'-0'+i+'.jpg';
      const original=fs.readFileSync(path.join(root,'src',name));
      assert.ok(original.length>10000);
      assert.ok(original.equals(fs.readFileSync(path.join(root,'docs',name))));
    }
  }
});

test('Complete directions use the same timed journeys across the six languages', () => {
  const langs = ['ru', 'lt', 'en', 'pl', 'uk', 'de'];
  let reference;
  for (const lang of langs) {
    const file = 'bus/guide/' + lang + '.html';
    const html = fs.readFileSync(path.join(root, 'docs', file), 'utf8');
    assert.equal(html, fs.readFileSync(path.join(root, 'src', file), 'utf8'));
    assert.ok(html.includes('<html lang="' + lang + '">'));
    const timing = Array.from(html.matchAll(/<time>([^<]+)<\/time>/g), m => m[1]);
    assert.ok(timing.length > 200);
    reference ??= timing;
    assert.deepEqual(timing, reference);
    assert.equal(html.match(/class="example"/g)?.length, 115);
    assert.equal(html.match(/data-period="after"/g)?.length, 21);
    assert.equal(html.match(/class="directory-card"/g)?.length, 19);
    for (const other of langs) assert.ok(html.includes('href="' + other + '.html"'));
    const home = fs.readFileSync(path.join(root, 'docs', lang, 'index.html'), 'utf8');
    assert.ok(home.includes('href="/' + file + '"'));
    if (lang !== 'de') {
      const shortcut = fs.readFileSync(path.join(root, 'docs/bus', (lang === 'ru' ? 'index' : lang) + '.html'), 'utf8');
      assert.ok(shortcut.includes('href="/' + file + '"'));
    }
  }
  for (const file of ['church.webp', 'guide.css', 'guide.js', 'tables.js']) {
    assert.ok(fs.statSync(path.join(root, 'docs/bus/guide', file)).size > 1000);
  }
});
