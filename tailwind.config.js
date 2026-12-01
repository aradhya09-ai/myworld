/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        baby: '#FFE4EF',
        blush: '#FFC4D6',
        cherry: '#F28FB5',
        dark: '#642D46',
        cream: '#FFF7FB',
        mauve: '#9C6B84',
      },
      fontFamily: {
        sans: ['Quicksand', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        hand: ['"Gochi Hand"', 'cursive'],
      },
      boxShadow: {
        soft: '0 18px 45px -20px rgba(242, 143, 181, 0.55)',
        lift: '0 28px 60px -24px rgba(100, 45, 70, 0.35)',
        innerpink: 'inset 0 0 0 1px rgba(242, 143, 181, 0.28)',
      },
      borderRadius: {
        pink: '28px',
        blob: '42% 58% 55% 45% / 45% 42% 58% 55%',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0) rotate(-2deg)' },
          '50%': { transform: 'translateY(-18px) rotate(2deg)' },
        },
        drift: {
          '0%': { transform: 'translateY(0) translateX(0)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'translateY(-120vh) translateX(30px)', opacity: '0' },
        },
        wiggle: {
          '0%,100%': { transform: 'rotate(-4deg)' },
          '50%': { transform: 'rotate(4deg)' },
        },
        pop: {
          '0%': { transform: 'scale(.8)', opacity: '0' },
          '60%': { transform: 'scale(1.04)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        twinkle: {
          '0%,100%': { opacity: '.25', transform: 'scale(.85)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% 50%' },
          '100%': { backgroundPosition: '-200% 50%' },
        },
        blink: {
          '0%,92%,100%': { transform: 'scaleY(1)' },
          '96%': { transform: 'scaleY(.08)' },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        drift: 'drift linear infinite',
        wiggle: 'wiggle 2.6s ease-in-out infinite',
        pop: 'pop .45s ease-out both',
        twinkle: 'twinkle 3s ease-in-out infinite',
        shimmer: 'shimmer 3.5s linear infinite',
        blink: 'blink 5.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
