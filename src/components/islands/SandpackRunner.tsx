/**
 * The Sandpack editor and console. Loaded lazily by Playground.tsx only after the
 * reader clicks "Run", so pages don't pay for Sandpack until it's used.
 */
import {
  SandpackCodeEditor,
  SandpackConsole,
  SandpackLayout,
  SandpackProvider,
  type SandpackPredefinedTemplate,
  type SandpackTheme,
} from '@codesandbox/sandpack-react';

/** Sandpack theme built from FDE Path tokens, so it follows the theme toggle live. */
const theme: SandpackTheme = {
  colors: {
    surface1: 'var(--fp-surface)',
    surface2: 'var(--fp-border)',
    surface3: 'var(--fp-surface-2)',
    clickable: 'var(--fp-text-muted)',
    base: 'var(--fp-text)',
    disabled: 'var(--fp-text-subtle)',
    hover: 'var(--fp-text-strong)',
    accent: 'var(--fp-accent)',
    error: '#ef4444',
    errorSurface: 'color-mix(in srgb, #ef4444 12%, var(--fp-surface))',
  },
  syntax: {
    plain: 'var(--fp-text-strong)',
    comment: { color: 'var(--fp-text-subtle)', fontStyle: 'italic' },
    keyword: 'var(--fp-interview)',
    tag: 'var(--fp-note)',
    punctuation: 'var(--fp-text-muted)',
    definition: 'var(--fp-accent)',
    property: 'var(--fp-note)',
    static: 'var(--fp-warning)',
    string: 'var(--fp-tip)',
  },
  font: {
    body: 'var(--sl-font)',
    mono: 'var(--sl-font-mono)',
    size: '14px',
    lineHeight: '1.7',
  },
};

interface Props {
  files: Record<string, string>;
  template: SandpackPredefinedTemplate;
}

export default function SandpackRunner({ files, template }: Props) {
  return (
    <SandpackProvider template={template} files={files} theme={theme} options={{ autorun: true }}>
      <SandpackLayout>
        <SandpackCodeEditor showLineNumbers showTabs={Object.keys(files).length > 1} />
        <SandpackConsole standalone resetOnPreviewRestart showHeader />
      </SandpackLayout>
    </SandpackProvider>
  );
}
