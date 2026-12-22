// Runs the real page and uses it the way a person would, by tapping and typing.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadContent, openPage } = require('./helpers');

const { SYM } = loadContent();
const TEST_KEY = 'symptom-sketch-test-v1';

// Chooses a symptom, taps its pictures, and returns the first sentence on the finished card.
function sentenceFor(symptom, { places = [], feels = [], after = () => {} } = {}) {
  const page = openPage();
  page.tap(`sym:${symptom}`);
  if (page.heading() === SYM[symptom].where) { page.tap(...places.map(p => `places:${p}`)); page.next(); }
  page.tap(...feels.map(f => `feels:${f}`));
  after(page);
  page.toCard();
  return page.sentences()[0];
}

test('a full run from choosing a symptom to the card', async () => {
  const page = openPage();
  page.tap('sym:pain');
  assert.match(page.$('.now').textContent, /Call 911.*It is chest pain/s);
  assert.equal(page.heading(), 'Where does it hurt?');
  page.tap('places:Right knee'); page.next();

  page.tap('feels:throb', 'feels:burn');
  page.type('#own', 'a hot drum.'); page.next();

  page.tap('ans0:Stays in one place', 'ans1:An injury'); page.next();

  page.type('#num', '3'); page.type('#unit', 'weeks');
  page.tap('onset:Suddenly', 'pat:waves', 'lasts:Minutes', 'often:Every day', 'before:No, this is new'); page.next();

  page.tap('usual:1', 'worst:3'); page.next();

  page.tap('worse:Moving', 'better:Cold', 'also:swell');
  page.type('#tried', 'Ice'); page.type('#worry', 'Missing work'); page.next();

  assert.equal(page.heading(), 'Your card is ready');
  const said = 'For the past 3 weeks, I’ve had throbbing and burning pain in my right knee. I’d describe it as: a hot drum. It started suddenly and comes and goes. At its worst, I can only do the basics.';
  assert.deepEqual(page.sentences(), [said]);
  assert.deepEqual(page.facts(), {
    Symptom: 'Pain', Where: 'Right knee', Description: 'Throbbing, Burning', 'In my words': 'a hot drum.',
    'Does it spread': 'Stays in one place', 'Did something start it': 'An injury',
    Started: '3 weeks ago, suddenly', Pattern: 'Comes and goes', 'Each time lasts': 'Minutes', 'How often': 'Every day',
    'Had it before': 'No, this is new', 'Most days': 'It slows me down', 'At its worst': 'I can only do the basics',
    'Worse with': 'Moving', 'Better with': 'Cold', 'Also have': 'Swelling', 'Already tried': 'Ice', 'My main worry': 'Missing work',
  });

  page.tap('copy:card');
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(page.copied.startsWith(`Say this first: ${said}`));
  assert.ok(page.copied.endsWith('Made by the patient. Not a diagnosis.'));
});

test('every symptom shows its warning signs and source first, and reaches a card', () => {
  for (const [key, symptom] of Object.entries(SYM)) {
    const page = openPage();
    page.tap(`sym:${key}`);
    const box = page.$('.now');
    assert.deepEqual([...box.querySelectorAll('li')].map(li => li.textContent), symptom.now[1], key);
    assert.equal(box.querySelector('a').href, `https://medlineplus.gov/ency/article/${symptom.src}.htm`, key);
    page.toCard();
    assert.equal(page.heading(), 'Your card is ready', key);
    assert.doesNotMatch(page.$('#app').innerHTML, /undefined|NaN|\[object/, key);
  }
});

test('the emergency list is on the start page and the card', () => {
  const page = openPage();
  assert.match(page.$('.help').textContent, /Get help now instead.*911.*988/s);
  page.tap('demo:1');
  assert.match(page.$('.help').textContent, /Get help now instead/);
});

test('card sentence: dizziness', () => assert.equal(
  sentenceFor('dizzy', { feels: ['spin'] }), 'I have dizziness like the room is spinning.'));

test('card sentence: headache, with a single unit of time', () => assert.equal(
  sentenceFor('head', { feels: ['h_band'], after: p => { p.next(); p.next(); p.type('#num', '1'); p.type('#unit', 'weeks'); } }),
  'For the past week, I’ve had headaches that feel like a tight band.'));

test('card sentence: skin is "on", with several places', () => assert.equal(
  sentenceFor('skin', { places: ['Chest', 'Left forearm'], feels: ['d_hive'] }),
  'I have a skin problem on my chest and my left forearm, with hives.'));

test('card sentence: swelling is "in"', () => assert.equal(
  sentenceFor('swell', { places: ['Left foot or ankle'], feels: ['w_pit'] }),
  'I have swelling in my left foot or ankle, that keeps a dent when I press it.'));

test('card sentence: breathing, with two pictures', () => assert.equal(
  sentenceFor('breath', { feels: ['effort', 'lying'] }), 'I have trouble breathing when I am active and when I lie flat.'));

test('card sentence: nothing chosen still reads as a sentence', () => assert.equal(
  sentenceFor('tired'), 'I have tiredness.'));

test('at most three pictures are kept, and the oldest drops out', () => {
  const page = openPage();
  page.tap('sym:dizzy', 'feels:spin', 'feels:faint', 'feels:float', 'feels:unsteady');
  assert.deepEqual(['spin', 'faint', 'float', 'unsteady'].map(id => page.pressed(`feels:${id}`)), [false, true, true, true]);
});

test('choosing one side of a comparison replaces the other', () => {
  const page = openPage();
  page.tap('sym:dizzy', 'versus:spin/faint', 'versus:faint/spin');
  assert.equal(page.pressed('feels:spin'), false);
  assert.equal(page.pressed('feels:faint'), true);
});

test('"None of these" clears other answers, and they clear it', () => {
  const page = openPage();
  page.tap('sym:dizzy'); page.next();
  page.tap('ans1:Nausea', 'ans1:Headache', 'ans1:None of these');
  assert.equal(page.facts()['What comes with it'], 'None of these');
  page.tap('ans1:Nausea');
  assert.equal(page.facts()['What comes with it'], 'Nausea');
});

test('typed text cannot add markup to the card', () => {
  const page = openPage();
  page.tap('sym:dizzy');
  page.type('#own', '<img src=x>');
  page.toCard();
  assert.equal(page.$('aside img'), null);
  assert.match(page.sentences()[0], /<img src=x>/);
});

test('search finds symptoms by everyday words', () => {
  const page = openPage();
  page.type('#find', 'itchy');
  assert.ok(page.has('sym:skin'));
  assert.ok(!page.has('sym:pain'));
  page.type('#find', 'qqq');
  assert.match(page.$('#picker').textContent, /No match/);
});

test('backing out of a new second symptom returns to the card without it', () => {
  const page = openPage();
  page.tap('demo:1', 'more:1', 'sym:skin');
  page.back();
  assert.equal(page.heading(), 'Your card is ready');
  assert.equal(page.sentences().length, 1);
});

test('going back from editing a finished symptom keeps it on the card', () => {
  const page = openPage();
  page.tap('demo:1', 'more:1', 'sym:tired');
  page.toCard();
  const before = page.sentences();
  assert.equal(before.length, 2);
  page.tap('edit:0');
  page.back();
  assert.equal(page.heading(), 'Your card is ready');
  assert.deepEqual(page.sentences(), before);
});

test('describing a symptom stores nothing', () => {
  const page = openPage();
  page.tap('sym:dizzy', 'feels:spin');
  page.toCard();
  assert.equal(page.window.localStorage.length, 0);
  assert.equal(page.window.sessionStorage.length, 0);
});

test('the picture test hides labels, scores a round and saves only totals', () => {
  const page = openPage({ hash: '#picture-test' });
  page.type('#group', 'dizzy');
  page.tap('quiz:1');
  for (let i = 0; i < SYM.dizzy.opts.length; i++) {
    assert.match(page.heading(), /^Dizziness: which one is this\?$/);
    page.tap('ans:Not sure');
  }
  const saved = JSON.parse(page.window.localStorage.getItem(TEST_KEY));
  assert.deepEqual(saved, { people: 1, hit: {}, seen: Object.fromEntries(SYM.dizzy.opts.map(o => [o[0], 1])) });
  assert.match(page.$('#app').textContent, /1 round finished/);
});

test('the picture test counts right answers', () => {
  const page = openPage({ hash: '#picture-test' });
  page.type('#group', 'dizzy');
  page.tap('quiz:1');
  for (let i = 0; i < SYM.dizzy.opts.length; i++) {
    const drawing = page.$('.quiz > svg').outerHTML;
    // The right word is found by matching the drawing, as a person who reads it correctly would.
    const right = SYM.dizzy.opts.find(o => {
      const holder = page.document.createElement('div');
      holder.innerHTML = `<svg viewBox="0 0 160 120" aria-hidden="true">${loadContent().PIX[o[0]]}</svg>`;
      return holder.innerHTML === drawing;
    });
    page.tap(`ans:${right[1]}`);
  }
  const saved = JSON.parse(page.window.localStorage.getItem(TEST_KEY));
  assert.deepEqual(saved.hit, saved.seen);
});
