// Generates src/app-themes.css from the app's theme palette, so the site and its phone mockups use
// exactly the app's colours. Run after changing mobile/src/theme/palette.js or ThemeProvider.tsx:
//   node scripts/gen-app-themes.mjs
// The output is committed: Vercel builds the website without the (private) mobile submodule.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { palettes, heroGradient, buttonGradient, THEME_IDS, DEFAULT_THEME_ID } = require('../../mobile/src/theme/palette.js');

const SITE_THEME = DEFAULT_THEME_ID; // the site wears the app's default theme (Graphite)

const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${a})`;
};
const gradient = (angle, { colors, locations }) =>
  `linear-gradient(${angle}, ${colors.map((c, i) => `${c} ${Math.round(locations[i] * 100)}%`).join(', ')})`;

/*
 * Surface style per theme × mode — mirrors glassByTheme / shadowsByTheme in mobile/src/theme/ThemeProvider.tsx.
 * edge: the card hairline [token, alpha]; flat: no card lift; heroIsLight: dark text and the light logo on the hero.
 */
const LIFTED = { light: { edge: ['outline-variant', 0.7], shadow: '0 10px 28px -12px rgb(15 40 25 / 0.16)' }, dark: { edge: ['on-surface', 0.1], shadow: '0 14px 34px -10px rgb(0 0 0 / 0.6)' } };
const STYLE = {
  forest: {
    light: { ...LIFTED.light, income: 'rgb(222 244 229 / 0.9)', expense: 'rgb(255 226 212 / 0.9)', backdrop: ['#F2F6EA', '#F7F6EE', '#C5E1A5', 0.35], ink: '#1B4D34' },
    dark: { ...LIFTED.dark, income: 'rgb(30 127 69 / 0.28)', expense: 'rgb(200 80 30 / 0.3)', backdrop: ['#10221A', '#0B1A12', '#2E7D32', 0.18], ink: '#1B4D34' },
  },
  ocean: {
    light: { ...LIFTED.light, shadow: '0 10px 28px -12px rgb(10 40 60 / 0.18)', income: 'rgb(222 244 229 / 0.9)', expense: 'rgb(255 226 212 / 0.9)', backdrop: ['#EAF2F6', '#F2F6F8', '#9FD3E0', 0.35], ink: '#0E4C6E' },
    dark: { ...LIFTED.dark, income: 'rgb(30 127 69 / 0.28)', expense: 'rgb(200 80 30 / 0.3)', backdrop: ['#0C1D28', '#08141C', '#1F7A99', 0.18], ink: '#0E4C6E' },
  },
  clay: {
    light: { ...LIFTED.light, shadow: '0 12px 28px -14px rgb(90 50 20 / 0.22)', income: 'rgb(222 240 226 / 0.9)', expense: 'rgb(255 224 208 / 0.9)', backdrop: ['#F1E6DA', '#F4EEE6', '#E8C9A8', 0.4], ink: '#6E3A22' },
    dark: { ...LIFTED.dark, income: 'rgb(30 127 69 / 0.28)', expense: 'rgb(200 80 30 / 0.3)', backdrop: ['#24160F', '#1A1210', '#8A4B2E', 0.2], ink: '#6E3A22' },
  },
  midnight: {
    light: { flat: true, edge: ['tertiary-container', 0.4], income: 'rgb(222 244 229 / 0.7)', expense: 'rgb(255 226 212 / 0.7)', backdrop: ['#F2EFE4', '#F5F3EC', '#E9DDB0', 0.35], ink: '#1A2440' },
    dark: { flat: true, edge: ['tertiary-container', 0.25], income: 'rgb(30 127 69 / 0.22)', expense: 'rgb(200 80 30 / 0.22)', backdrop: ['#111830', '#0D1220', '#D4AF37', 0.08], ink: '#1A2440' },
  },
  graphite: {
    light: { flat: true, heroIsLight: true, edge: ['outline-variant', 1], income: 'rgb(230 244 234 / 0.6)', expense: 'rgb(253 232 228 / 0.6)', backdrop: ['#FAFAF9', '#FAFAF9', '#FAFAF9', 0], ink: '#FAFAF9' },
    dark: { flat: true, edge: ['outline-variant', 1], income: 'rgb(30 127 69 / 0.16)', expense: 'rgb(194 52 31 / 0.16)', backdrop: ['#0E0E0E', '#0E0E0E', '#0E0E0E', 0], ink: '#0E0E0E' },
  },
};

const TOKENS = [
  'surface', 'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest', 'on-surface', 'on-surface-variant', 'outline', 'outline-variant', 'primary', 'primary-container', 'on-primary', 'on-primary-container', 'primary-fixed', 'secondary', 'secondary-container', 'tertiary', 'tertiary-container', 'success', 'on-hero', 'on-button'];

function vars(id, scheme) {
  const p = palettes[id][scheme];
  const s = STYLE[id][scheme];
  const hero = heroGradient[id][scheme];
  const flatHero = hero.colors.every((c) => c === hero.colors[0]);
  const [top, bottom, glow, glowA] = s.backdrop;
  const card = scheme === 'dark' ? p['surface-container-high'] : p['surface-container'];
  const v = {
    ...Object.fromEntries(TOKENS.map((t) => [t, p[t].toLowerCase()])),
    'brand-ink': p['on-surface'].toLowerCase(),
    'hero-gradient': gradient('180deg', hero),
    'hero-button': gradient('135deg', buttonGradient[id][scheme]),
    'hero-ink': s.ink,
    // The site's own emphasis tiles (white text): the hero gradient, or where the hero is flat (Graphite) a dark
    // surface that stands out from the page — the near-black button colour in light, a raised grey in dark.
    'brand-surface': !flatHero
      ? gradient('180deg', hero)
      : scheme === 'light'
        ? gradient('135deg', buttonGradient[id][scheme])
        : `linear-gradient(135deg, ${p['surface-container-highest']}, ${p['surface-container-high']})`,
    'on-brand-surface': (!flatHero ? p['on-hero'] : scheme === 'light' ? p['on-button'] : p['on-surface']).toLowerCase(),
    'bt-shadow-card': s.flat ? 'none' : scheme === 'dark' ? '0 20px 40px -16px rgb(0 0 0 / 0.6)' : '0 12px 32px -12px rgb(15 40 25 / 0.16)',
    'bt-shadow-phone': scheme === 'dark' ? '0 40px 90px -30px rgb(0 0 0 / 0.9)' : '0 40px 80px -30px rgb(15 15 15 / 0.35)',
    'glass-fill': p['surface-container'],
    'glass-fill-strong': card,
    'glass-edge': rgba(p[s.edge[0]], s.edge[1]),
    'glass-shadow': s.flat ? 'none' : s.shadow,
    'glass-accent-badge': rgba(p['primary-fixed'], scheme === 'dark' ? 0.15 : 0.7),
    'glass-accent': p.primary,
    'tint-income': `linear-gradient(135deg, ${s.income}, ${p['surface-container']})`,
    'tint-expense': `linear-gradient(135deg, ${s.expense}, ${p['surface-container']})`,
    'backdrop-top': top,
    'backdrop-bottom': bottom,
    'backdrop-glow': rgba(glow, glowA),
    // Display switches for the mockups (the app's glass.scenery / flat-hero sheen / heroIsLight logo).
    scenery: s.flat ? 'none' : 'block',
    'hero-sheen': flatHero ? 'none' : 'block',
    'hero-logo-on-dark': s.heroIsLight ? 'none' : 'inline-flex',
    'hero-logo-on-light': s.heroIsLight ? 'inline-flex' : 'none',
  };
  return Object.entries(v).map(([k, val]) => `  --${k}: ${val};`).join('\n') + `\n  color-scheme: ${scheme};`;
}

const indent = (block) => block.replace(/^/gm, '  ');
let css = `/* Generated by scripts/gen-app-themes.mjs from mobile/src/theme/palette.js — do not edit by hand. */

/* The site wears the app's default theme (${SITE_THEME}): light by default, dark when the visitor's system prefers it
   unless they picked a mode with the toggle. */
:root {
${vars(SITE_THEME, 'light')}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
${indent(vars(SITE_THEME, 'dark'))}
  }
}

:root[data-theme='dark'] {
${vars(SITE_THEME, 'dark')}
}

/* Every theme × mode, for the "Make it yours" switcher: wrap a mockup in one of these classes. */
`;
for (const id of THEME_IDS) for (const scheme of ['light', 'dark']) css += `\n.app-theme-${id}-${scheme} {\n${vars(id, scheme)}\n}\n`;

const out = fileURLToPath(new URL('../src/app-themes.css', import.meta.url));
writeFileSync(out, css);
console.log(`wrote ${out} (${THEME_IDS.length} themes, site = ${SITE_THEME})`);
