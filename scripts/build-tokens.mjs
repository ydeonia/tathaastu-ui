// tokens/tokens.json is the only place a colour, size or duration is written. This makes the web and Flutter copies from it.
//   node scripts/build-tokens.mjs           writes them
//   node scripts/build-tokens.mjs --check   fails if a copy is out of date
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const t = JSON.parse(readFileSync(new URL('tokens/tokens.json', root), 'utf8'));
const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const rgba = ([hex, a]) => `rgba(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')}, ${a})`;
const note = 'Made from tokens/tokens.json by scripts/build-tokens.mjs. Do not edit.';

// The five colours an accent can replace (palette.ts writes --tu-acc-* for light and --tu-acc-d-* for dark).
const ACCENTED = ['primary', 'onPrimary', 'tonal', 'onTonal', 'link'];
const theme = (mode, d) => [
  ...Object.entries(t.color[mode]).map(([k, v]) => `  --tu-${kebab(k)}: ${ACCENTED.includes(k) ? `var(--tu-acc-${d}${kebab(k)}, ${v})` : v};`),
  ...['card', 'edge', 'hair', 'cell'].map((k) => `  --tu-glass-${k}: ${rgba(t.glass[mode][k])};`),
  `  --tu-glow-a: ${t.glass[mode].glowA * 100}%;`, `  --tu-glow-b: ${t.glass[mode].glowB * 100}%;`,
].join('\n');

const css = `/* ${note} */
:root, .tu-scope {
${theme('light', '')}
${Object.entries(t.radius).map(([k, v]) => `  --tu-r-${kebab(k)}: ${v}px;`).join('\n')}
${Object.entries(t.motion).map(([k, v]) => `  --tu-${kebab(k)}: ${/scale/i.test(k) ? v : v + 'ms'};`).join('\n')}
${Object.entries(t.button.web).map(([k, v]) => `  --tu-btn-${k}: ${v}px;`).join('\n')}
${Object.entries(t.button.font).map(([k, v]) => `  --tu-btn-font-${k}: ${v}px;`).join('\n')}
  --tu-btn-max: ${t.button.maxInRow}px;
  --tu-springy: cubic-bezier(0.34, 1.56, 0.64, 1);
}
.dark, .dark .tu-scope {
  color-scheme: dark;
${theme('dark', 'd-')}
}
`;

const ts = `// ${note}
export const tokens = ${JSON.stringify(t, null, 2)} as const;
`;

const c = (hex, a = 1) => `Color(0x${Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase()}${hex.slice(1).toUpperCase()})`;
const dartTheme = (mode) => `  static const TuColors ${mode} = TuColors(
${Object.entries(t.color[mode]).map(([k, v]) => `    ${k}: ${c(v)},`).join('\n')}
${['card', 'edge', 'hair', 'cell'].map((k) => `    glass${k[0].toUpperCase() + k.slice(1)}: ${c(...t.glass[mode][k])},`).join('\n')}
    glowA: ${t.glass[mode].glowA},
    glowB: ${t.glass[mode].glowB},
  );`;
const names = [...Object.keys(t.color.light), 'glassCard', 'glassEdge', 'glassHair', 'glassCell'];
const dart = `// ${note}
import 'package:flutter/painting.dart';

/// Every colour of one theme.
class TuColors {
  const TuColors({
${names.map((n) => `    required this.${n},`).join('\n')}
    required this.glowA,
    required this.glowB,
  });

${names.map((n) => `  final Color ${n};`).join('\n')}

  /// Strength of the two glows behind the glass, 0 to 1.
  final double glowA;
  final double glowB;

${dartTheme('light')}

${dartTheme('dark')}

  /// The colours a person can pick from.
  static const Map<String, Color> accents = {
${Object.entries(t.accents).map(([k, v]) => `    '${k}': ${c(v)},`).join('\n')}
  };

  /// The same theme with the five accent colours replaced.
  TuColors withAccentColors({
    required Color primary,
    required Color onPrimary,
    required Color tonal,
    required Color onTonal,
    required Color link,
  }) {
    return TuColors(
${names.map((n) => `      ${n}: ${n},`).join('\n')}
      glowA: glowA,
      glowB: glowB,
    );
  }
}

/// Corner sizes.
abstract final class TuRadius {
${Object.entries(t.radius).map(([k, v]) => `  static const double ${k} = ${v};`).join('\n')}
}

/// Durations and press sizes.
abstract final class TuMotion {
${Object.entries(t.motion).map(([k, v]) => (/scale/i.test(k) ? `  static const double ${k} = ${v};` : `  static const Duration ${k} = Duration(milliseconds: ${v});`)).join('\n')}
}

/// Button heights, text sizes, and the widest a button gets in a row.
abstract final class TuButtonSize {
${Object.entries(t.button.phone).map(([k, v]) => `  static const double ${k} = ${v};`).join('\n')}
${Object.entries(t.button.font).map(([k, v]) => `  static const double font${k.toUpperCase()} = ${v};`).join('\n')}
  static const double maxInRow = ${t.button.maxInRow};
}
`;

let stale = 0;
for (const [path, text] of [['web/src/tokens.css', css], ['web/src/tokens.ts', ts], ['flutter/lib/src/tokens.g.dart', dart]]) {
  const file = new URL(path, root);
  if (process.argv.includes('--check')) {
    let now = '';
    try { now = readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { /* missing counts as out of date */ }
    if (now !== text) { console.error('Out of date: ' + path); stale = 1; }
  } else { writeFileSync(file, text); console.log('Wrote ' + path); }
}
process.exit(stale);
