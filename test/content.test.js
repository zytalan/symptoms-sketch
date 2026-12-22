// Checks on the content itself: symptoms.js against pictures.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadContent } = require('./helpers');

const { SYM, GROUPS, PIX, scaleNames } = loadContent();
const symptoms = Object.entries(SYM);
const text = value => typeof value === 'string' && value.trim() !== '';

test('there are symptoms to check', () => assert.ok(symptoms.length > 0));

for (const [key, symptom] of symptoms) {
  test(`${key}: has warning signs under a heading`, () => {
    const [heading, signs] = symptom.now;
    assert.ok(text(heading));
    assert.ok(signs.length > 0);
    assert.ok(signs.every(text));
  });

  test(`${key}: links to a MedlinePlus article`, () => assert.match(symptom.src, /^\d{6}$/));

  test(`${key}: every picture it uses exists`, () => {
    for (const id of [symptom.pic, ...symptom.opts.map(option => option[0])]) assert.ok(text(PIX[id]), `no picture "${id}"`);
  });

  test(`${key}: every option has a word, a comparison and a phrase for the sentence`, () => {
    for (const option of symptom.opts) assert.ok(option.slice(0, 4).length === 4 && option.slice(0, 4).every(text), option[0]);
  });

  test(`${key}: comparisons point at two different options of its own`, () => {
    const ids = symptom.opts.map(option => option[0]);
    assert.ok(symptom.cmp.length > 0);
    for (const [a, b, ...words] of symptom.cmp) {
      assert.ok(ids.includes(a), `no option "${a}"`);
      assert.ok(ids.includes(b), `no option "${b}"`);
      assert.notEqual(a, b);
      assert.ok(words.length === 3 && words.every(text));
    }
  });

  test(`${key}: every drawing on its scale exists`, () => {
    for (const [label, drawing] of symptom.scale?.[1] ?? []) {
      assert.ok(text(label));
      // null draws a cross, "#..." a colour drop, "r:..." a size; anything else names a drawing.
      const drawn = drawing === null || /^#[0-9a-f]{6}$/i.test(drawing) || /^r:\d+$/.test(drawing) || scaleNames.includes(drawing);
      assert.ok(drawn, `no drawing "${drawing}"`);
    }
  });
}

test('picture ids are not shared between options', () => {
  const ids = symptoms.flatMap(([, symptom]) => symptom.opts.map(option => option[0]));
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('every picture is used by a symptom', () => {
  const used = new Set(symptoms.flatMap(([, symptom]) => symptom.opts.map(option => option[0])));
  assert.deepEqual(Object.keys(PIX).filter(id => !used.has(id)), []);
});

test('the start page lists every symptom exactly once', () => {
  assert.deepEqual(GROUPS.flatMap(group => group[1]).sort(), Object.keys(SYM).sort());
});
