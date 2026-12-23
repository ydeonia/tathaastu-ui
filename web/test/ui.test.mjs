import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup as html } from 'react-dom/server';
import { accentVars, Button, contrast, FollowButton, GlassPage, IconButton, palette, readable, Switch, Tabs, tokens } from '../../dist/index.js';

const css = readFileSync(new URL('../../dist/styles.css', import.meta.url), 'utf8');
const noop = () => {};

test('contrast matches the WCAG numbers', () => {
  assert.equal(contrast('#000', '#ffffff'), 21);
  assert.equal(contrast('#777777', '#777777'), 1);
  assert.ok(Math.abs(contrast('#767676', '#ffffff') - 4.54) < 0.01);
});

test('every accent gives readable text in both themes', () => {
  let n = 0;
  for (let r = 0; r <= 255; r += 51) for (let g = 0; g <= 255; g += 51) for (let b = 0; b <= 255; b += 51) {
    const accent = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
    for (const theme of ['light', 'dark']) {
      const p = palette(accent, theme);
      for (const [bg, ink] of [[p.primary, p.onPrimary], [p.tonal, p.onTonal], [theme === 'light' ? '#ffffff' : '#1f2937', p.link]]) {
        assert.ok(contrast(bg, ink) >= 4.5, `${accent} ${theme}: ${ink} on ${bg} is ${contrast(bg, ink).toFixed(2)}`); n += 1;
      }
    }
  }
  assert.equal(n, 216 * 2 * 3);
});

test('the built-in colours are readable too', () => {
  for (const c of [tokens.color.light, tokens.color.dark]) {
    for (const [bg, ink] of [[c.primary, c.onPrimary], [c.tonal, c.onTonal], [c.danger, c.onDanger], [c.surface, c.link], [c.surface, c.text], [c.page, c.muted]]) assert.ok(contrast(bg, ink) >= 4.5, `${ink} on ${bg}`);
  }
});

test('a colour that is already readable is left alone', () => assert.equal(readable('#7c2d12', '#ffffff'), '#7c2d12'));

test('an accent that is not a hex colour changes nothing', () => {
  assert.deepEqual(accentVars('red; } body {'), {});
  assert.equal(html(h(GlassPage, { accent: 'url(x)' })), '<div class="tu-scope tu-page"></div>');
});

test('accents reach the styles: every variable that is written is read', () => {
  const vars = Object.keys(accentVars('#3b82f6'));
  assert.equal(vars.length, 11);
  for (const v of vars) assert.ok(css.includes(`var(${v},`), v);
});

test('every variable the styles read exists', () => {
  const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]).concat(['--dx', '--dy']));
  for (const [, v] of css.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(v) || v.startsWith('--tu-acc-'), v);
});

test('Follow says its state, and does not celebrate one that loads already on', () => {
  const on = html(h(FollowButton, { on: true, onToggle: noop }));
  assert.match(on, /aria-pressed="true"/); assert.match(on, />Following</); assert.match(on, /data-pop="false"/); assert.doesNotMatch(on, /tu-burst/);
  assert.match(html(h(FollowButton, { on: false, onToggle: noop, labels: { off: 'Save', on: 'Saved' } })), /aria-pressed="false".*>Save</);
});

test('white ink deepens the accent until white reads on it', () => {
  for (const theme of ['light', 'dark']) for (const accent of ['#ff6b35', '#facc15', '#3b82f6']) {
    const p = palette(accent, theme, 'white');
    assert.equal(p.onPrimary, '#ffffff');
    assert.ok(contrast(p.primary, '#ffffff') >= 4.5, `${accent} ${theme} ${p.primary}`);
  }
});

test('Follow passes extra settings to its button, and looks the same while busy', () => {
  const out = html(h(FollowButton, { on: true, onToggle: noop, busy: true, 'data-testid': 'follow-temple' }));
  assert.match(out, /<button[^>]*data-testid="follow-temple"/);
  assert.match(out, /aria-busy="true"/);
  assert.doesNotMatch(out, /disabled/);
});

test('a loading button cannot be pressed twice', () => assert.match(html(h(Button, { loading: true }, 'Save')), /disabled="".*aria-busy="true".*tu-spin/));

test('controls have names and roles', () => {
  assert.match(html(h(IconButton, { label: 'Share', icon: null })), /aria-label="Share"/);
  assert.match(html(h(Switch, { label: 'Dark', checked: true, onChange: noop })), /role="switch".*aria-checked="true".*aria-label="Dark"/);
  const tabs = html(h(Tabs, { label: 'T', value: 'b', onChange: noop, items: [{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }] }));
  assert.match(tabs, /aria-selected="false" tabindex="-1".*aria-selected="true" tabindex="0"/);
});

test('less motion switches off every movement', () => {
  const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  for (const c of ['.tu-btn', '.tu-ibtn', '.tu-link', '.tu-chip', '.tu-burst', '.tu-switch::after']) assert.ok(block.includes(c), c);
});
