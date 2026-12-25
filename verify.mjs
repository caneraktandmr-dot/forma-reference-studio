import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const code = fs.readFileSync('app.js', 'utf8');
const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));

const handlers = new Map();
const nodes = new Map();
const bolds = new Map();
const downloads = [];
let clipboard = '';

function makeNode(id, extra = {}) {
  const node = {
    id,
    innerHTML: '',
    textContent: '',
    hidden: false,
    value: 'all',
    dataset: {},
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {},
    getAttribute() { return 'false'; },
    addEventListener(type, fn) { handlers.set(`${id}:${type}`, fn); },
    querySelector(sel) {
      if (sel === 'b') {
        if (!bolds.has(id)) bolds.set(id, { textContent: '' });
        return bolds.get(id);
      }
      return null;
    },
    click() {},
    focus() {},
    blur() {},
    ...extra,
  };
  nodes.set(id, node);
  return node;
}

for (const id of ids) makeNode(id);

const tabs = [...html.matchAll(/class="collection-tab[^"]*"[^>]*data-mode="([^"]+)"/g)]
  .map(m => makeNode(`tab-${m[1]}`, { dataset: { mode: m[1] } }));
const chips = [...html.matchAll(/class="chip[^"]*"[^>]*data-category="([^"]+)"/g)]
  .map(m => makeNode(`chip-${m[1]}`, { dataset: { category: m[1] } }));
const views = [makeNode('view-0'), makeNode('view-1')];

const store = new Map();
const localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) };
const document = {
  querySelector(sel) {
    assert.ok(sel.startsWith('#'), `unexpected selector ${sel}`);
    const id = sel.slice(1);
    if ((id === 'copySpec' || id === 'sendHumanoit') && !nodes.has(id)) return makeNode(id);
    assert.ok(nodes.has(id), `missing element ${sel} in index.html`);
    return nodes.get(id);
  },
  querySelectorAll(sel) {
    if (sel.startsWith('.collection-tab')) return tabs;
    if (sel.startsWith('.chip')) return chips;
    if (sel === '.view') return views;
    return [];
  },
  getElementById(id) { return nodes.get(id) ?? null; },
  addEventListener(type, fn) { handlers.set(`document:${type}`, fn); },
  createElement() {
    return { href: '', download: '', click() { downloads.push(this.download); } };
  },
  activeElement: { tagName: 'BODY' },
};

class Blob {
  constructor(parts) { this.text = parts.join(''); }
}
const URL = { createObjectURL: () => 'blob:forma', revokeObjectURL() {} };
const sandbox = {
  document, localStorage, Blob, URL,
  navigator: { clipboard: { writeText: async text => { clipboard = text; } } },
  setTimeout: () => 0,
  console, Date, JSON, Math, Number, Set, Object, String, Array,
};

vm.runInNewContext(`${code}\n;globalThis.__forma = { ITEMS, KIND, SOURCE_URL, ANGLE, figures, match, render, detail, state, exportSelection };`, sandbox, { filename: 'app.js' });

const { ITEMS, KIND, SOURCE_URL, ANGLE, figures, match, render, detail, state, exportSelection } = sandbox.__forma;
const cardCount = () => (nodes.get('cards').innerHTML.match(/<article class="pose-card/g) || []).length;

assert.equal(new Set(ITEMS.map(x => x.id)).size, ITEMS.length, 'duplicate item ids');
assert.equal(ITEMS.length, 21, 'expected 21 cards');
assert.equal(cardCount(), 21, 'initial render card count');

const tabModes = new Set(tabs.map(t => t.dataset.mode));
const chipCategories = new Set(chips.map(c => c.dataset.category));
const selectOptions = id => new Set([...html.matchAll(new RegExp(`<select id="${id}"[\\s\\S]*?</select>`, 'g'))]
  .flatMap(block => [...block[0].matchAll(/<option value="([^"]+)"/g)].map(m => m[1])));

for (const x of ITEMS) {
  assert.ok(SOURCE_URL[x.source], `missing source url for ${x.id}`);
  assert.ok(KIND[x.kind], `missing kind label for ${x.id}`);
  assert.ok(ANGLE[x.angle], `missing angle label for ${x.id}`);
  assert.ok(figures[x.pose], `missing figure for ${x.id}`);
  assert.ok(tabModes.has(x.group), `missing tab for group ${x.group}`);
  assert.ok(chipCategories.has(x.category), `missing chip for category ${x.category}`);
  assert.ok(selectOptions('sourceFilter').has(x.source), `missing source option ${x.source}`);
  assert.ok(selectOptions('mapFilter').has(x.kind), `missing map option ${x.kind}`);
  assert.ok(selectOptions('styleFilter').has(x.style), `missing style option ${x.style}`);
}

for (const [id, expected] of [['tab-all', 21], ['tab-pose', 8], ['tab-model', 4], ['tab-costume', 4], ['tab-tool', 5]]) {
  assert.equal(String(bolds.get(id)?.textContent), String(expected), `count for ${id}`);
}
assert.match(nodes.get('chip-sculpt').innerHTML, /<b>3<\/b>/, 'sculpt chip count');
assert.match(nodes.get('chip-pipeline').innerHTML, /<b>2<\/b>/, 'pipeline chip count');

handlers.get('sourceFilter:change')({ target: { value: 'oxybrush' } });
assert.equal(cardCount(), 5, 'oxybrush source filter');
assert.equal(state.source, 'oxybrush');

handlers.get('resetFilters:click')();
handlers.get('collectionTabs:click')({ target: { closest: () => tabs.find(t => t.dataset.mode === 'tool') } });
assert.equal(cardCount(), 5, 'tool collection tab');

handlers.get('resetFilters:click')();
handlers.get('search:input')({ target: { value: 'retopoloji' } });
assert.equal(cardCount(), 1, 'search by Turkish keyword');

handlers.get('resetFilters:click')();
detail('oxy-brushes');
assert.match(nodes.get('detailContent').innerHTML, /data-map-choice="brush"/, 'tool map picker');
assert.match(nodes.get('detailContent').innerHTML, /github\.com\/crisprintsstuff\/OxyBrush/, 'oxybrush link');

handlers.get('exportButton:click')();
assert.deepEqual(downloads, ['forma-collection.json'], 'json export download');

console.log('Forma verification passed: 21 cards, 4 sources, filters, detail picker, JSON export.');
