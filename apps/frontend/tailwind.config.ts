import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        // Skote-inspired admin palette
        admin: {
          bg: '#f5f6fa', // content background
          sidebar: '#2a3042', // dark navy sidebar
          sidebarHover: '#32394e',
          sidebarText: '#a6b0cf',
          sidebarLabel: '#6a7187',
          primary: '#556ee6', // Skote primary blue
          primaryDark: '#4458b8',
          success: '#34c38f',
          warning: '#f1b44c',
          danger: '#f46a6a',
          info: '#50a5f1',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
