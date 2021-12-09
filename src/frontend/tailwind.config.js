module.exports = {
  purge: ['./src/**/*.html', './src/**/*.scss', './src/**/*.ts'],
  theme: {
    fontFamily: {
      // sans: `Poppins, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"`,
      sans: `Lato, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"`,
      serif: `Georgia, Cambria, "Times New Roman", Times, serif`,
      mono: `Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`,
    },
    extend: {
      fontSize: {
        '2xs': '.6rem',
      },
      minWidth: {
        32: '8rem',
        48: '12rem',
        64: '16rem',
      },
      maxHeight: {
        'screen-60': '60vh',
      },
      transitionTimingFunction: {
        'out-custom': 'cubic-bezier(0.215, 0.61, 0.355, 1)',
      },
      keyframes: {
        fadein: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
      animation: {
        fadein: 'fadein .75s forwards',
      },
    },
  },
  variants: {
    display: ['responsive', 'group-hover'],
    textColor: ['responsive', 'hover', 'focus', 'active', 'group-hover'],
    backgroundColor: ['responsive', 'hover', 'focus', 'active', 'group-hover'],
    textDecoration: ['responsive', 'hover', 'focus', 'group-hover'],
    visibility: ['responsive', 'group-hover'],
    height: ['responsive', 'hover', 'group-hover'],
    borderWidth: ['responsive', 'last', 'hover', 'focus'],
    padding: ['responsive', 'first', 'last'],
    margin: ['responsive', 'first', 'last'],
    opacity: ['responsive', 'hover', 'group-hover'],
    animation: ['responsive', 'hover', 'focus'],
  },
  plugins: [require('@tailwindcss/custom-forms')],
};
