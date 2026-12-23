// Button colours from ONE accent colour. Every pair of text and background is checked to 4.5:1 (WCAG AA) and moved if it falls short.

const DARK_INK = '#1a1a1a';
const SURFACE = { light: '#ffffff', dark: '#1f2937' } as const;
const TINT = { light: 0.14, dark: 0.24 } as const;
export const AA = 4.5;

type Rgb = [number, number, number];
export type Theme = 'light' | 'dark';
/** The text on filled buttons: 'auto' takes whichever reads better on the accent, 'white' deepens the accent until white reads. */
export type Ink = 'auto' | 'white';
export interface Palette { primary: string; onPrimary: string; tonal: string; onTonal: string; link: string }

/** '#rgb' or '#rrggbb' as numbers 0 to 255; null for anything else. */
export function parseHex(input: string): Rgb | null {
  let s = input.trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + [...s.slice(1)].map((c) => c + c).join('');
  return /^#[0-9a-f]{6}$/.test(s) ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Rgb : null;
}

const toHex = (c: Rgb) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const mix = (a: Rgb, share: number, b: Rgb): Rgb => a.map((v, i) => v * share + b[i] * (1 - share)) as Rgb;

function luminance(c: Rgb): number {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast of two colours, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [x, y] = [parseHex(a), parseHex(b)];
  if (!x || !y) return 1;
  const [l, m] = [luminance(x), luminance(y)];
  return (Math.max(l, m) + 0.05) / (Math.min(l, m) + 0.05);
}

/** The nearest shade of `colour` that is readable on `on`: mixed with black or white in 2.5% steps, only as far as needed. */
export function readable(colour: string, on: string, target = AA): string {
  const [c, bg] = [parseHex(colour), parseHex(on)];
  if (!c || !bg) return colour;
  const end: Rgb = contrast('#ffffff', on) > contrast('#000000', on) ? [255, 255, 255] : [0, 0, 0];
  for (let share = 0; share < 1; share += 0.025) {
    const out = toHex(mix(end, share, c));
    if (contrast(out, on) >= target) return out;
  }
  return toHex(end);
}

/** The five button colours for an accent; null when it is not a hex colour. */
export function palette(accent: string, theme: Theme, ink: Ink = 'auto'): Palette | null {
  const rgb = parseHex(accent);
  if (!rgb) return null;
  const base = toHex(rgb);
  const onPrimary = ink === 'auto' && contrast(base, DARK_INK) >= contrast(base, '#ffffff') ? DARK_INK : '#ffffff';
  const tonal = toHex(mix(rgb, TINT[theme], parseHex(SURFACE[theme])!));
  const onTonal = readable(base, tonal);
  return { primary: readable(base, onPrimary), onPrimary, tonal, onTonal, link: readable(onTonal, SURFACE[theme]) }; // a link sits on plain and on tinted cards
}

/** CSS variables that recolour everything inside the element they are set on: the glow is the accent itself, the rest are its readable shades. Empty for something that is not a hex colour. */
export function accentVars(accent: string, ink: Ink = 'auto'): Record<string, string> {
  const rgb = parseHex(accent);
  if (!rgb) return {};
  const out: Record<string, string> = { '--tu-acc-glow': toHex(rgb) };
  for (const [theme, prefix] of [['light', '--tu-acc-'], ['dark', '--tu-acc-d-']] as const) {
    for (const [k, v] of Object.entries(palette(accent, theme, ink)!)) out[prefix + k.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())] = v;
  }
  return out;
}
