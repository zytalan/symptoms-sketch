// The 20-person picture test: codes, scoring, the tester's page and the results page.
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { openPage } = require('./helpers');

const stage1 = page => vm.runInContext('STAGE1', page.context);
const plain = value => JSON.parse(JSON.stringify(value));
const S1 = stage1(openPage());
const ids = plain(S1.items).map(item => item.id);
const allRight = Object.fromEntries(plain(S1.items).map(item => [item.id, item.word]));
const people = (n, answers) => Array.from({ length: n }, () => S1.encode(answers));

function takeTest(page, answer = 'Not sure') {
  page.tap('take:1');
  for (let i = 0; i < ids.length; i++) page.tap(`ans:${answer}`);
  return page.$('.code').textContent;
}

test('the set is the 14 pain and 5 dizziness pictures', () => {
  assert.equal(ids.length, 19);
  assert.equal(plain(S1.items).filter(item => item.k === 'pain').length, 14);
  assert.equal(plain(S1.items).filter(item => item.k === 'dizzy').length, 5);
});

test('a code gives back the same answers', () => {
  const answers = { ...allRight, stab: 'Burning', spin: 'Not sure' };
  const back = plain(S1.decode(S1.encode(answers)));
  assert.equal(back.state, 'ok');
  assert.deepEqual(back.answers, answers);
});

test('any single changed or missing character is caught', () => {
  const code = S1.encode(allRight, 'A1B2C3');
  for (let i = 0; i < code.length; i++) {
    assert.notEqual(S1.decode(code.slice(0, i) + (code[i] === '7' ? '8' : '7') + code.slice(i + 1)).state, 'ok', `changed ${i}`);
    assert.notEqual(S1.decode(code.slice(0, i) + code.slice(i + 1)).state, 'ok', `missing ${i}`);
  }
});

test('codes are found inside messages, repeats and bad ones are left out', () => {
  const [a, b] = people(2, allRight);
  const out = plain(S1.add([a], `Hi! here it is: ${b.toLowerCase()}.\n${a}\n${b}\nPT1ABC`));
  assert.deepEqual(out, { codes: [a, b], added: 1, repeat: 2, old: 0, damaged: 1 });
});

test('a code made with other drawings is recognised and not counted', () => {
  const page = openPage({ change: context => vm.runInContext("PIX.stab += '<path d=\"M0 0\"/>'", context) });
  const code = stage1(page).encode(allRight);
  assert.equal(S1.decode(code).state, 'old');
  assert.equal(S1.tally([code]).people, 0);
});

test('66% is not rounded up: 13 of 20 falls short and 14 of 20 reaches it', () => {
  const wrong = { ...allRight, stab: 'Burning' };
  const stab = codes => S1.tally(codes).pictures.find(p => p.id === 'stab');
  assert.equal(stab([...people(13, allRight), ...people(7, wrong)]).reached, false);
  assert.equal(stab([...people(14, allRight), ...people(6, wrong)]).reached, true);
  assert.equal(stab([...people(19, allRight), ...people(10, wrong)]).reached, false); // 65.5%
});

test('the stage passes at 15 pictures with 20 people, and not before', () => {
  const missing = n => ({ ...allRight, ...Object.fromEntries(ids.slice(0, n).map(id => [id, 'Not sure'])) });
  assert.equal(S1.tally(people(20, missing(4))).passed, true);
  assert.equal(S1.tally(people(20, missing(5))).passed, false);
  assert.equal(S1.tally(people(19, allRight)).passed, false);
});

test('a tester sees each picture once, no other pages, and ends with a valid code', () => {
  const page = openPage({ hash: '#take-picture-test' });
  assert.equal(page.$('nav').hidden, true);
  page.tap('take:1');
  const drawings = new Set();
  for (let i = 0; i < ids.length; i++) {
    drawings.add(page.$('.quiz > svg').outerHTML);
    page.tap('ans:Not sure');
  }
  assert.equal(drawings.size, ids.length);
  const back = plain(S1.decode(page.$('.code').textContent));
  assert.equal(back.state, 'ok');
  assert.ok(Object.values(back.answers).every(word => word === 'Not sure'));
  assert.equal(page.$('#app a'), null);
});

test('a tester can go back and change an answer', () => {
  const page = openPage({ hash: '#take-picture-test' });
  page.tap('take:1');
  const first = page.$('.quiz > svg').outerHTML;
  page.tap('ans:Not sure', 'unanswer:1');
  assert.equal(page.$('.quiz > svg').outerHTML, first);
  assert.match(page.$('.quiz').textContent, /Picture 1 of 19/);
});

test('a reload keeps the tester’s place, then their code', () => {
  const page = openPage({ hash: '#take-picture-test' });
  page.tap('take:1', 'ans:Not sure', 'ans:Not sure');
  const again = openPage({ hash: '#take-picture-test', storage: { ...page.window.localStorage } });
  assert.match(again.$('.quiz').textContent, /Picture 3 of 19/);
  for (let i = 2; i < ids.length; i++) again.tap('ans:Not sure');
  const code = again.$('.code').textContent;
  const later = openPage({ hash: '#take-picture-test', storage: { ...again.window.localStorage } });
  assert.equal(later.$('.code').textContent, code);
});

test('two people on one phone get different codes', () => {
  const page = openPage({ hash: '#take-picture-test' });
  assert.notEqual(takeTest(page), takeTest(page));
});

test('the 20-person test leaves the other test’s totals alone', () => {
  const page = openPage({ hash: '#take-picture-test' });
  takeTest(page);
  assert.equal(page.window.localStorage.getItem('symptom-sketch-test-v1'), null);
});

test('the results page adds codes, names wrong answers and keeps them', () => {
  const page = openPage({ hash: '#picture-results' });
  const codes = people(20, { ...allRight, stab: 'Burning' });
  page.type('#paste', codes.join('\n'));
  page.tap('addcodes:1');
  const text = page.$('#app').textContent;
  assert.match(text, /20 results added/);
  assert.match(text, /Stage 1 passed/);
  assert.match(text, /18 of 19 pictures reach 66%/);
  assert.match(text, /Chosen instead: Burning 20/);
  page.type('#paste', codes[0]);
  page.tap('addcodes:1');
  assert.match(page.$('#said').textContent, /^1 was already here$/);
  page.tap(`dropcode:${codes[0]}`);
  assert.match(page.$('#app').textContent, /19 of 20 people so far/);
  const again = openPage({ hash: '#picture-results', storage: { ...page.window.localStorage } });
  assert.match(again.$('#app').textContent, /19 of 20 people so far/);
});

test('the results page gives the tester link', () => {
  const page = openPage({ hash: '#picture-results' });
  page.tap('copy:link');
  assert.equal(page.copied, 'https://symptom-sketch.test/#take-picture-test');
});
