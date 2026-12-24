const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const run = (file, context) => vm.runInContext(read(file), context, { filename: file });

// The content on its own, without a page.
function loadContent() {
  const context = vm.createContext({});
  run('pictures.js', context);
  run('symptoms.js', context);
  // Through JSON so the values are ordinary objects that deepEqual can compare.
  const content = JSON.parse(vm.runInContext('JSON.stringify({SYM, GROUPS, PIX})', context));
  content.scaleNames = vm.runInContext('Object.keys(SCALE)', context);
  return content;
}

// The whole page, running the scripts index.html names, in the order it names them.
// Outside requests (the web font) are never made.
function openPage({ hash = '', storage = {}, change } = {}) {
  const dom = new JSDOM(read('index.html'), {
    url: 'https://symptom-sketch.test/' + hash,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const { document } = window;
  const page = { window, document, copied: null };
  window.scrollTo = () => {};
  Object.defineProperty(window.navigator, 'clipboard', {
    value: { writeText: async text => { page.copied = text; } },
  });
  for (const [key, value] of Object.entries(storage)) window.localStorage.setItem(key, value);
  const context = dom.getInternalVMContext();
  page.context = context;
  // change(context) can alter the content after it loads and before the scripts that use it.
  for (const script of document.querySelectorAll('script[src]')) {
    if (script.getAttribute('src') === 'stage1.js') change?.(context);
    run(script.getAttribute('src'), context);
  }

  const $ = selector => document.querySelector(selector);
  const byKey = key => [...document.querySelectorAll('#app [data-k]')].find(el => el.dataset.k === key);
  page.$ = $;
  page.has = key => Boolean(byKey(key));
  page.tap = (...keys) => {
    for (const key of keys) {
      const el = byKey(key);
      if (!el) throw new Error(`Nothing to tap for "${key}" on: ${$('#app h2, #app h1')?.textContent}`);
      el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    }
  };
  page.type = (selector, value) => {
    const el = $(selector);
    el.value = value;
    el.dispatchEvent(new window.Event('input', { bubbles: true }));
  };
  page.pressed = key => byKey(key).getAttribute('aria-pressed') === 'true';
  page.heading = () => $('#app h2, #app h1').textContent;
  page.next = () => page.tap('go:1');
  page.back = () => page.tap('go:-1');
  page.toCard = () => { while (page.has('go:1')) page.next(); };
  page.sentences = () => [...document.querySelectorAll('blockquote')].map(el => el.textContent);
  page.facts = () => Object.fromEntries([...document.querySelectorAll('dt')].map(dt => [dt.textContent, dt.nextElementSibling.textContent]));
  return page;
}

module.exports = { loadContent, openPage };
