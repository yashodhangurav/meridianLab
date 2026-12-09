/** @type {import('tailwindcss').Config} */
const remScale = {};
for (let i = 0; i <= 480; i++) {
  remScale[i] = `${i / 10}rem`;
}
[500, 600, 690, 800, 1131, 1200].forEach((n) => {
  remScale[n] = `${n / 10}rem`;
});

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      laptop: '1280px',
      xl: '1440px',
    },
    spacing: {
      px: '1px',
      ...remScale,
    },
    borderRadius: {
      none: '0',
      xs: '0.4rem',
      sm: '0.5rem',
      DEFAULT: '1rem',
      md: '0.7rem',
      lg: '1rem',
      xl: '1.5rem',
      full: '9999px',
      inherit: 'inherit',
    },
    fontSize: {
      xs: ['1.2rem', { lineHeight: '1.2' }],
      sm: ['1.4rem', { lineHeight: '1.2' }],
      base: ['1.5rem', { lineHeight: '1.2' }],
      lg: ['1.8rem', { lineHeight: '1.2' }],
      xl: ['2.2rem', { lineHeight: '1.1' }],
      '2xl': ['3.4rem', { lineHeight: '1.1' }],
    },
    extend: {
      colors: {
        navy: {
          950: '#070E1B',
          900: '#0B1528',
          800: '#0F1E36',
          700: '#1E3252',
          600: '#334B70',
        },
        medical: {
          50: '#EFF5FF',
          100: '#DCE8FE',
          200: '#B8D0FC',
          500: '#1D5FD6',
          600: '#144BB2',
          700: '#0F3A8A',
        },
        teal: {
          50: '#ECFDF9',
          100: '#CCFBF1',
          500: '#0D9488',
          600: '#0F766E',
        },
        clinical: {
          surface: '#F4F6F9',
          curtain: '#EDF1F6',
          light: '#E8EFFB',
          muted: '#5D6B82',
          border: '#0F1E36',
        },
        status: {
          success: '#15803D',
          'success-bg': '#ECFDF5',
          'success-border': '#BBF7D0',
          warning: '#B45309',
          'warning-bg': '#FFFBEB',
          'warning-border': '#FDE68A',
          error: '#B91C1C',
          'error-bg': '#FEF2F2',
          'error-border': '#FECACA',
        },
      },
      transitionTimingFunction: {
        'custom-in': 'cubic-bezier(.785,.135,.15,.86)',
        spring: 'cubic-bezier(.68,-.55,.27,1.55)',
      },
    },
  },
  plugins: [],
};
