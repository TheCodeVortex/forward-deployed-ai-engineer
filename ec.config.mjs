// @ts-check
/**
 * Expressive Code config. It lives in its own file (not astro.config.mjs) because it
 * holds functions and plugins, which the <Code> component can only load from here.
 */
import { defineEcConfig } from '@astrojs/starlight/expressive-code';
import { pluginCollapsibleSections } from '@expressive-code/plugin-collapsible-sections';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';

export default defineEcConfig({
  themes: ['github-dark-default', 'github-light-default'],
  // Follow Starlight's data-theme attribute (the theme toggle), not just the OS setting.
  themeCssSelector: (theme) => `[data-theme='${theme.type}']`,
  plugins: [pluginCollapsibleSections(), pluginLineNumbers()],
  shiki: {
    // Shiki's Markdown grammar embeds "elixir-heex", which Shiki bundles as "heex".
    // Without the alias, every ```md block logs a warning and loses that grammar.
    langAlias: { 'elixir-heex': 'heex' },
  },
  defaultProps: {
    // Line numbers on demand: ```py showLineNumbers
    showLineNumbers: false,
    // Wrap long lines in terminal frames (commands), scroll in editor frames (code).
    overridesByLang: {
      'bash,sh,shell,powershell,txt': { wrap: true },
    },
  },
  styleOverrides: {
    borderRadius: '10px',
    borderColor: 'var(--fp-border)',
    codeFontFamily: 'var(--sl-font-mono)',
    codeFontSize: '0.90625rem',
    codeLineHeight: '1.7',
    uiFontFamily: 'var(--sl-font)',
    frames: {
      frameBoxShadowCssValue: 'none',
      editorActiveTabIndicatorTopColor: 'var(--sl-color-accent)',
      terminalTitlebarDotsOpacity: '0.35',
    },
    // The themes' line-number grays are under 4.5:1 (3.6:1 on light); these meet AA.
    lineNumbers: {
      foreground: ({ theme }) => (theme.type === 'dark' ? '#8b949e' : '#656d76'),
    },
    textMarkers: {
      // Quieter insert/delete highlights than the defaults.
      insBackground: 'color-mix(in srgb, #22c55e 14%, transparent)',
      insBorderColor: 'color-mix(in srgb, #22c55e 55%, transparent)',
      delBackground: 'color-mix(in srgb, #ef4444 14%, transparent)',
      delBorderColor: 'color-mix(in srgb, #ef4444 55%, transparent)',
      markBackground: 'color-mix(in srgb, var(--fp-accent) 14%, transparent)',
      markBorderColor: 'color-mix(in srgb, var(--fp-accent) 55%, transparent)',
    },
  },
});
