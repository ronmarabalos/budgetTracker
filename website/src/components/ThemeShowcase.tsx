import { useState } from 'react';

import { ThemeDark, ThemeLight } from './icons';
import { HomeScreenMock, Phone } from './PhoneMockup';
import { SectionHeading } from './Sections';

// Same ids, names and order as the app's Appearance page (mobile/src/theme/palette.js); Graphite is the default.
const THEMES = [
  { id: 'graphite', name: 'Graphite', blurb: 'Near-monochrome and flat. The default.' },
  { id: 'forest', name: 'Forest', blurb: 'Spendify green, rolling hills, soft lift.' },
  { id: 'ocean', name: 'Ocean', blurb: 'Deep sea blue with gentle waves.' },
  { id: 'midnight', name: 'Midnight', blurb: 'Navy and gold, thin gold lines.' },
  { id: 'clay', name: 'Clay', blurb: 'Terracotta and sand, warm and cosy.' },
] as const;
type ThemeId = (typeof THEMES)[number]['id'];
type Mode = 'light' | 'dark';

/** Three stripes in a theme's own colours: its accent, light page and dark page (read from the generated theme classes). */
function Swatch({ id }: { id: ThemeId }) {
  return (
    <span className="flex h-9 w-full overflow-hidden rounded-lg border border-outline-variant" aria-hidden="true">
      <span className={`app-theme-${id}-light flex-1`} style={{ background: 'var(--brand-surface)' }} />
      <span className={`app-theme-${id}-light flex-1`} style={{ background: 'var(--surface)' }} />
      <span className={`app-theme-${id}-dark flex-1`} style={{ background: 'var(--surface)' }} />
    </span>
  );
}

export function ThemeShowcase() {
  const [theme, setTheme] = useState<ThemeId>('graphite');
  const [mode, setMode] = useState<Mode>('light');
  const name = THEMES.find((t) => t.id === theme)!.name;

  return (
    <section id="themes" aria-labelledby="themes-title" className="overflow-hidden py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionHeading
            id="themes-title"
            eyebrow="Make it yours"
            title="Five themes, each in light and dark"
            intro="Pick the look that fits you in Profile → Appearance. Every theme changes the colours and the feel of the whole app, and every one is checked for readable text."
          />

          <fieldset className="mt-10">
            <legend className="sr-only">Theme</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {THEMES.map((t) => (
                <label
                  key={t.id}
                  // An outline, not a ring: .glass-card sets its own box-shadow, which would hide a ring.
                  className={`glass-card cursor-pointer rounded-2xl p-3 outline-primary transition hover:-translate-y-0.5 has-[:focus-visible]:outline-offset-4 ${
                    theme === t.id ? 'outline-2' : 'has-[:focus-visible]:outline-2'
                  }`}>
                  <input
                    type="radio"
                    name="app-theme"
                    value={t.id}
                    checked={theme === t.id}
                    onChange={() => setTheme(t.id)}
                    className="sr-only"
                  />
                  <Swatch id={t.id} />
                  <span className="mt-2 block text-sm font-bold">{t.name}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-on-surface-variant">{t.blurb}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="sr-only">Mode</legend>
            <div className="inline-flex rounded-full border border-outline-variant bg-surface-container-low p-1">
              {(['light', 'dark'] as const).map((m) => (
                <label
                  key={m}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                    mode === m ? 'hero-button' : 'text-on-surface-variant'
                  }`}>
                  <input type="radio" name="app-mode" value={m} checked={mode === m} onChange={() => setMode(m)} className="sr-only" />
                  {m === 'light' ? <ThemeLight className="h-4 w-4" /> : <ThemeDark className="h-4 w-4" />}
                  {m === 'light' ? 'Light' : 'Dark'}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className={`app-theme-${theme}-${mode} flex justify-center text-on-surface`}>
          <Phone label={`Spendify dashboard in the ${name} theme, ${mode} mode, with sample data`}>
            <HomeScreenMock />
          </Phone>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {name}, {mode} mode.
      </p>
    </section>
  );
}
