const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    theme: {
        extend: {
            colors: {
                paper: v('paper'),
                panel: v('panel'),
                ink: v('ink'),
                mute: v('mute'),
                faint: v('faint'),
                line: v('line'),
                run: v('run'),
                warn: v('warn'),
                stop: v('stop'),
            },
            fontFamily: {
                sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
                mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
            },
            fontSize: {
                xs: ['12px', { lineHeight: '16px' }],
                sm: ['13px', { lineHeight: '18px' }],
                base: ['14px', { lineHeight: '20px' }],
                lg: ['16px', { lineHeight: '22px' }],
                xl: ['22px', { lineHeight: '26px', letterSpacing: '-0.015em' }],
                hero: ['44px', { lineHeight: '46px', letterSpacing: '-0.03em' }],
            },
            borderRadius: { DEFAULT: '4px', md: '6px', lg: '8px' },
            keyframes: {
                slide: { from: { transform: 'translateX(24px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
                fade: { from: { opacity: '0' }, to: { opacity: '1' } },
            },
            animation: { slide: 'slide 180ms ease-out', fade: 'fade 120ms ease-out' },
        },
    },
    plugins: [],
};