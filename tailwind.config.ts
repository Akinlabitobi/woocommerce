import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', ...defaultTheme.fontFamily.sans],
        serif: ['var(--font-serif)', ...defaultTheme.fontFamily.serif],
      },
      colors: {
        luxury: {
          dark: '#1a1a1a',
          light: '#fafafa',
          accent: '#d4af37',
          rose: '#f5e6e0',
          slate: '#8b8b8b',
        },
        // ByKeerah brand palette (matches bykeerah.com aesthetic)
        bk: {
          dark: '#3D4A52',    // Deep slate — primary text & UI
          slate: '#4D5D64',   // Mid-tone slate — secondary text
          mid: '#6B7A82',     // Muted slate — helper text
          mist: '#CAD0D7',    // Light blue-gray — borders
          light: '#F4F6F7',   // Near-white — page backgrounds
          accent: '#C4A882',  // Warm sand-gold — CTA / highlights
          ivory: '#FAFAF8',   // Pure soft white
        },
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'bounce-slow': 'bounce 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      transitionDuration: {
        '0': '0ms',
        '250': '250ms',
        '350': '350ms',
        '400': '400ms',
        '500': '500ms',
      },
      backdropBlur: {
        xs: '2px',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
  ],
}

export default config
