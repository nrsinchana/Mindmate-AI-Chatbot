/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        heading: ['"DM Sans"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: '#F7F8F4',
        mist: '#EEF3EE',
        sage: {
          DEFAULT: '#789B83',
          50: '#F2F6F3',
          100: '#E3ECE6',
          200: '#C7DACD',
          400: '#8EAE98',
          500: '#789B83',
          600: '#5C8068',
          700: '#426B55',
        },
        lavender: {
          DEFAULT: '#EAE5F4',
          50: '#F6F4FB',
          100: '#EAE5F4',
          200: '#D8CEF0',
          500: '#8E7AB5',
          600: '#6F5B96',
          700: '#534175',
        },
        serenity: {
          DEFAULT: '#E5EFF5',
          50: '#F2F7FA',
          100: '#E5EFF5',
          200: '#CCE0EC',
          500: '#5E8CA8',
          600: '#466F89',
        },
        beige: {
          DEFAULT: '#F2EBDD',
          50: '#FAF7F0',
          100: '#F2EBDD',
          200: '#E6DAC2',
        },
        ink: {
          DEFAULT: '#303B35',
          muted: '#849087',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -8px rgba(66, 107, 85, 0.08)',
        card: '0 4px 20px -4px rgba(48, 59, 53, 0.05)',
        float: '0 16px 40px -12px rgba(48, 59, 53, 0.10)',
      },
    },
  },
  plugins: [],
};
