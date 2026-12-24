const color = (name) => ({ opacityValue }) => opacityValue === undefined
  ? `var(--${name})`
  : `color-mix(in srgb, var(--${name}) calc(${opacityValue} * 100%), transparent)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: color('paper'), 2: color('paper-2'), 3: color('paper-3') },
        vellum: color('vellum'),
        ink: { DEFAULT: color('ink'), 2: color('ink-2'), 3: color('ink-3'), 4: color('ink-4') },
        rule: { DEFAULT: color('rule'), strong: color('rule-strong') },
        oxblood: { DEFAULT: color('oxblood'), 2: color('oxblood-2') },
        umber: color('umber'),
        indigo: color('indigo'),
        verdigris: color('verdigris'),
        coral: { DEFAULT: color('coral') },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"EB Garamond"', 'Georgia', 'serif'],
        text: ['Spectral', '"Iowan Old Style"', 'Georgia', 'serif'],
        serif: ['Spectral', '"Iowan Old Style"', 'Georgia', 'serif'],
        sans: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        'display-xl': ['8.25rem', { lineHeight: '0.92', letterSpacing: '-0.015em' }],
        'display-l': ['5.25rem', { lineHeight: '0.94', letterSpacing: '-0.01em' }],
        'display-m': ['3.5rem', { lineHeight: '1.00', letterSpacing: '-0.005em' }],
        'display-s': ['2.25rem', { lineHeight: '1.10' }],
        tag: ['0.65625rem', { lineHeight: '1.40', letterSpacing: '0.12em' }],
        chip: ['0.6875rem', { lineHeight: '1.30', letterSpacing: '0.02em' }],
        body: ['1.0625rem', { lineHeight: '1.55' }],
      },
      maxWidth: {
        measure: 'var(--measure)',
        cover: '76rem',
      },
      borderRadius: {
        none: '0',
        DEFAULT: '2px',
        sm: '2px',
      },
      transitionDuration: {
        150: '150ms',
        320: '320ms',
        420: '420ms',
      },
    },
  },
  plugins: [],
}
