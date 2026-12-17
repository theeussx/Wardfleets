export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--wf-font-display)'],
        body: ['var(--wf-font-body)'],
        mono: ['var(--wf-font-mono)'],
      },
    },
  },
  plugins: [],
};
