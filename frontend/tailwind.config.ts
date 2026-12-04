import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        gov: {
          navy: '#0B1324',
          dark: '#0F172A',
          blue: '#1E3A8A',
          accent: '#2563EB',
          light: '#F7F8FA',
          border: '#E5E9F0',
          darkBorder: '#1E293B',
          darkCard: '#0F172A',
          darkBg: '#080D1A',
        },
      },
    },
  },
  plugins: [],
};

export default config;
