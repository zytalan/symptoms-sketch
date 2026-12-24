// Languages, saving, the diary and working offline.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { openPage, loadContent } = require('./helpers');

const { SYM } = loadContent();
const ROOT = path.join(__dirname, '..');
const inPage = (page, code) => vm.runInContext(code, page.context);
const json = (page, code) => JSON.parse(inPage(page, `JSON.stringify(${code})`));
const KEY = 'symptom-sketch-saved-v1';
const DAY = 864e5;
const chinese = { 'symptom-sketch-lang': 'zh' };
const saved = page => ({ ...page.window.localStorage });
const log = (page, sym, level, daysAgo, extra = {}) =>
  inPage(page, `STORE.addLog(${JSON.stringify({ sym, level, at: Date.now() - daysAgo * DAY, during: [], note: '', ...extra })})`);

test('the Chinese content has the same number of items as the English, in every list', () => {
  const zh = json(openPage(), 'ZH_SYM');
  assert.deepEqual(Object.keys(zh), Object.keys(SYM));
  for (const [key, y] of Object.entries(SYM)) {
    const z = zh[key];
    for (const list of ['opts', 'cmp', 'ask', 'worse', 'better']) assert.equal(z[list].length, y[list].length, `${key}.${list}`);
    assert.equal(z.now.length, y.now[1].length, `${key}.now`);
    y.ask.forEach((q, i) => assert.equal(z.ask[i][1].length, q[1].length, `${key}.ask ${q[0]}`));
    assert.equal(z.scale?.[1].length, y.scale?.[1].length, `${key}.scale`);
    assert.ok(z.cmp.every(c => c.length === 3), `${key}.cmp`);
    assert.equal(Boolean(z.where), Boolean(y.where), `${key}.where`);
    assert.equal(Boolean(z.pick), Boolean(y.pick), `${key}.pick`);
  }
});

test('every screen of every symptom is translated', () => {
  for (const key of Object.keys(SYM)) {
    const page = openPage({ storage: chinese });
    page.tap(`sym:${key}`);
    if (page.has('side:back')) page.tap('places:Chest', 'side:back', 'places:Left elbow');
    page.toCard();
    page.tap('save:1', 'check:1', 'edit:0');
    page.window.location.hash = '#diary';
    inPage(page, `dispatchEvent(new Event('hashchange'))`);
    page.type('#logsym', key);
    page.tap('level:2', 'log:1');
    page.window.location.hash = '#saved';
    inPage(page, `dispatchEvent(new Event('hashchange'))`);
    assert.deepEqual(json(page, '[...I18N.missing]'), [], key);
  }
});

test('answering in Chinese gives the doctor the same English card', () => {
  const answer = page => {
    page.tap('sym:pain', 'places:Right knee'); page.next();
    page.tap('feels:throb'); page.next();
    page.tap('ans1:An injury'); page.next(); page.next(); page.next();
    page.tap('better:Cold'); page.next();
    return page;
  };
  const zh = answer(openPage({ storage: chinese }));
  const en = answer(openPage());
  assert.deepEqual(zh.sentences(), en.sentences());
  assert.deepEqual(zh.facts(), en.facts());
  zh.tap('check:1');
  assert.equal(zh.sentences()[0], '我有疼痛，部位是右膝盖，感觉是跳痛。');
  assert.equal(zh.facts()['什么会减轻'], '冷敷');
});

test('search works in Chinese', () => {
  const page = openPage({ storage: chinese });
  page.type('#find', '头晕');
  assert.ok(page.has('sym:dizzy'));
  assert.ok(!page.has('sym:skin'));
});

test('the language button switches and is remembered', () => {
  const page = openPage();
  page.$('#lang').click();
  assert.equal(page.heading(), '让医生明白您的感觉');
  assert.equal(openPage({ storage: saved(page) }).heading(), '让医生明白您的感觉');
});

test('a card is stored only after Save, and opens again as it was', () => {
  const page = openPage();
  page.tap('demo:1');
  const before = page.sentences();
  assert.equal(page.window.localStorage.getItem(KEY), null);
  page.tap('save:1');
  assert.match(page.$('#said').textContent, /Saved on this device/);
  page.tap('save:1');
  assert.equal(json(page, 'STORE.read().cards').length, 1, 'saving again updates the same card');
  const later = openPage({ hash: '#saved', storage: saved(page) });
  later.tap(`open:${json(later, 'STORE.read().cards[0].id')}`);
  inPage(later, `dispatchEvent(new Event('hashchange'))`);
  assert.deepEqual(later.sentences(), before);
});

test('the page says so when the browser refuses to save', () => {
  const page = openPage();
  inPage(page, `Storage.prototype.setItem = () => { throw new Error('full') }`);
  page.tap('demo:1', 'save:1');
  assert.match(page.$('#said').textContent, /blocking saving/);
});

test('deleting takes two taps, and deleting everything leaves nothing', () => {
  const page = openPage({ hash: '#saved', storage: (() => { const p = openPage(); p.tap('demo:1', 'save:1'); return saved(p); })() });
  const id = json(page, 'STORE.read().cards[0].id');
  page.tap(`dropcard:${id}`);
  assert.equal(json(page, 'STORE.read().cards').length, 1);
  page.tap('wipe:1');
  assert.equal(json(page, 'STORE.read().cards').length, 1, 'a tap on another button does not confirm');
  page.tap('wipe:1');
  assert.equal(page.window.localStorage.getItem(KEY), null);
});

test('opening a saved card asks before replacing one in progress', () => {
  const page = openPage();
  page.tap('demo:1', 'save:1', 'reset:1', 'sym:skin');
  page.window.location.hash = '#saved';
  inPage(page, `dispatchEvent(new Event('hashchange'))`);
  const key = `open:${json(page, 'STORE.read().cards[0].id')}`;
  page.tap(key);
  assert.match(page.$('#app').textContent, /This replaces the card you’re making/);
});

test('a backup restores everything, and restoring twice adds nothing', () => {
  const page = openPage();
  page.tap('demo:1', 'save:1');
  log(page, 'dizzy', 2, 1, { note: 'on the bus' });
  const file = inPage(page, 'STORE.backup()');
  const other = openPage();
  other.context.file = file;
  assert.deepEqual(json(other, 'STORE.restore(file)'), { cards: 1, log: 1 });
  inPage(other, 'STORE.restore(file)');
  assert.deepEqual(json(other, 'STORE.read()'), json(page, 'STORE.read()'));
});

test('a damaged or hostile backup cannot add markup or unknown answers', () => {
  const page = openPage({ hash: '#saved' });
  const bad = '"><img src=x onerror=alert(1)>';
  page.context.file = JSON.stringify({ app: 'symptom-sketch',
    cards: [{ id: bad, at: 1.7e12, list: [{ sym: 'pain', places: [bad, 'Chest'], feels: [bad, 'throb'], own: bad, unit: bad, num: bad, pat: bad, worst: 99, ans: { 'Does it spread?': [bad] }, worse: [bad], also: [bad] }] }, { id: 'a', at: 1, list: [{ sym: '__proto__' }] }, null],
    log: [{ id: bad, sym: 'pain', at: 1.7e12, level: 1, during: [bad], note: bad }, { sym: 'pain', at: 'x', level: 1 }, { sym: 'nope', at: 1, level: 1 }] });
  assert.deepEqual(json(page, 'STORE.restore(file)'), { cards: 1, log: 1 });
  const [entry] = json(page, 'STORE.read().cards')[0].list;
  assert.deepEqual([entry.places, entry.feels, entry.unit, entry.num, entry.pat, entry.worst, entry.ans, entry.worse], [['Chest'], ['throb'], 'days', '', '', -1, {}, []]);
  inPage(page, `dispatchEvent(new Event('hashchange'))`);
  page.tap(`open:${json(page, 'STORE.read().cards[0].id')}`);
  inPage(page, `dispatchEvent(new Event('hashchange'))`);
  assert.equal(page.$('#app img'), null);
  page.window.location.hash = '#diary';
  inPage(page, `dispatchEvent(new Event('hashchange'))`);
  assert.equal(page.$('#app img'), null);
  for (const wrong of ['', '{}', 'null', '[]']) { page.context.file = wrong; assert.equal(inPage(page, 'STORE.restore(file)'), null); }
});

test('the diary shows the warning signs, needs a picture, and records an entry', () => {
  const page = openPage({ hash: '#diary' });
  page.type('#logsym', 'head');
  assert.match(page.$('.now').textContent, /worst headache of your life/);
  page.tap('log:1');
  assert.match(page.$('#said').textContent, /Pick a picture first/);
  page.tap('level:3', 'during:Light');
  page.type('#lognote', '<b>hi</b>');
  page.tap('log:1');
  const [x] = json(page, 'STORE.read().log');
  assert.deepEqual([x.sym, x.level, x.during, x.note], ['head', 3, ['Light'], '<b>hi</b>']);
  assert.ok(page.$('.chart .dot'));
  assert.match(page.$('.log').textContent, /<b>hi<\/b>/);
});

test('the diary refuses a time in the future', () => {
  const page = openPage({ hash: '#diary' });
  page.type('#logsym', 'head');
  page.tap('level:1');
  page.type('#logwhen', '2999-01-01T10:00');
  page.tap('log:1');
  assert.match(page.$('#said').textContent, /in the future/);
  assert.equal(json(page, 'STORE.read().log').length, 0);
});

test('the card carries a diary summary that can be left out', () => {
  const page = openPage();
  [[1, 5], [1, 4], [3, 3], [0, 2]].forEach(([level, ago]) => log(page, 'dizzy', level, ago));
  log(page, 'skin', 4, 1);
  page.tap('demo:1');
  assert.match(page.facts()['My diary'], /^4 entries, .+ to .+\. Worst noted: I can only do the basics \(1 of 4\)\. Noted most: It slows me down \(2 of 4\)\.$/);
  page.tap('withdiary:0');
  assert.equal(page.facts()['My diary'], undefined);
});

test('the reminder is a daily event that names no symptom, starting at the next such time', () => {
  const page = openPage();
  const ics = inPage(page, `STORE.reminder('08:05', 'Diary check-in', new Date(2026, 11, 31, 9, 0))`);
  assert.match(ics, /DTSTART:20270101T080500\r\n/);
  assert.match(ics, /RRULE:FREQ=DAILY;COUNT=30\r\n/);
  assert.match(ics, /SUMMARY:Diary check-in\r\n/);
  assert.match(inPage(page, `STORE.reminder('20:00', 'x', new Date(2026, 11, 31, 9, 0))`), /DTSTART:20261231T200000\r\n/);
});

test('the full-screen card is in English even when the app is in Chinese', () => {
  const page = openPage({ storage: chinese });
  page.tap('demo:1', 'check:1', 'show:1');
  assert.match(page.sentences()[0], /^For the past 5 days/);
  page.tap('show:');
  assert.ok(page.has('save:1'));
});

test('every file the page needs exists and is kept for offline use', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  const kept = vm.runInNewContext(`${fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')};FILES`, { self: { addEventListener() {} } });
  const used = [...html.matchAll(/(?:<script src|<link[^>]* href)="([^"]+)"/g), ...html.matchAll(/url\(([^)]+)\)/g)].map(m => m[1]);
  for (const file of [...used, ...manifest.icons.map(icon => icon.src)]) {
    assert.ok(kept.includes(file), `${file} is not in sw.js`);
  }
  for (const file of kept) assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} is missing`);
});

test('the page asks no other site for anything', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.doesNotMatch(html, /(?:src|href)="https?:|url\(["']?https?:/);
});
