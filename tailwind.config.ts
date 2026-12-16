import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';
import plugin from 'tailwindcss/plugin';
import tailwindcssAnimate from 'tailwindcss-animate';

export const breakpoints = new Map([
    ['xxs', 320],
    ['xs', 375],
    ['sm', 576],
    ['md', 768],
    ['lg', 992],
    ['xl', 1200],
    ['xxl', 1400],
]);

// dashkit migration tokens — sourced from app/scss/dashkit/_variables.scss after _solana-variables.scss overrides.
// Phase 2 replaces Bootstrap classes with `e-*-dk-*` utilities; Phase 3 deletes these once dashkit is gone.
//
// IMPORTANT: explorer renders dark-only today. Entries tagged `// light` below are unused at runtime —
// they're kept here so the migration mirrors the SCSS variable names 1:1 and stays easy to audit.
// When a real light theme lands, rename these to their light-theme equivalents (e.g. `gray-100` →
// `light-gray-100` or move under a `light` namespace) and drop this note.
const dkSpacer = '1.5rem';
export const dkColors = {
    white: '#ffffff',
    black: '#232323',
    'black-dark': '#0c0c0c',
    'gray-100': '#f9fdfc', // light — unused at runtime; rename when light theme lands
    'gray-200': '#f1f8f6', // light — unused at runtime
    'gray-300': '#e5ebe9', // light — unused at runtime
    'gray-400': '#c6e6de', // light — unused at runtime
    'gray-500': '#abd5c6', // light — unused at runtime
    'gray-600': '#b4b4b4', // shared light+dark (solana keeps this value in dark)
    'gray-700': '#698582', // light — unused at runtime
    'gray-800': '#387462', // light — unused at runtime
    'gray-900': '#1b4e3f', // light — unused at runtime
    'gray-600-dark': '#3a3a3a',
    'gray-700-dark': '#292929',
    'gray-800-dark': '#151515',
    'gray-900-dark': '#262626', // used for $table-striped-bg, $pagination-hover-bg, $list-group-hover-bg, $lighter
    primary: '#42ba96', // light — unused at runtime; dark uses `primary-on-dark`
    'primary-dark': '#eeeeee', // active/link color (both themes)
    'primary-on-dark': '#f5f5f5',
    success: '#19be56', // light — unused at runtime; dark uses `success-on-dark`
    'success-on-dark': '#26e97e',
    info: '#43b5c5', // shared light+dark
    warning: '#d83aeb', // light — unused at runtime; dark uses `warning-on-dark`
    'warning-on-dark': '#fa62fc',
    danger: '#b45be1', // shared light+dark
    'rainbow-1': '#fa62fc',
    'rainbow-2': '#be84e8',
    'rainbow-3': '#79abd2',
    'rainbow-4': '#38d0bd',
    'rainbow-5': '#1dd79b',
    'popover-bg': '#1A1A1A',
    'popover-border': 'rgba(255,255,255,0.1)',
    'input-placeholder-dark': '#ccc',
};

const config: Config = {
    content: ['./app/**/*.{ts,tsx}'],
    plugins: [
        tailwindcssAnimate,
        plugin(({ addUtilities }) => {
            addUtilities({
                '.scrollbar-hide': {
                    'scrollbar-width': 'none',
                    '-ms-overflow-style': 'none',
                    '&::-webkit-scrollbar': { display: 'none' },
                },
            });
        }),
    ],
    theme: {
        extend: {
            boxShadow: {
                // border for active states from Dashkit
                active: '0 0 0 0.15rem #e5e5e5',
                'active-sm': '0 0 0 1px #e5e5e5',
                'dk-card': 'none',
                'dk-lift': '0 1rem 2.5rem rgba(35, 35, 35, 0.1), 0 0.5rem 1rem -0.75rem rgba(35, 35, 35, 0.1)',
            },
            borderRadius: {
                lg: '0.25rem',
                md: '0.25rem',
                'dk-xs': '0.1875rem',
                'dk-sm': '0.25rem',
                dk: '0.375rem',
                'dk-lg': '0.5rem',
                'dk-pill': '200px',
            },
            fontSize: {
                'dk-xs': '0.625rem',
                'dk-sm': '0.8125rem',
                'dk-base': '0.9375rem',
                'dk-lg': '1.0625rem',
                'dk-h1': '1.625rem',
                'dk-h2': '1.25rem',
                'dk-h3': '1.0625rem',
                'dk-h4': '0.9375rem',
                'dk-h5': '0.8125rem',
                'dk-h6': '0.625rem',
            },
            spacing: {
                'dk-1': '0.1875rem',
                'dk-2': '0.375rem',
                'dk-3': '0.75rem',
                'dk-4': dkSpacer,
                'dk-5': '2.25rem',
                'dk-6': '4.5rem',
                'dk-7': '6.75rem',
                'dk-8': '13.5rem',
            },
            colors: {
                dk: dkColors,
                dark: {
                    accent: colors.neutral[100],
                    'accent-hover': colors.white,
                    background: dkColors['black-dark'],
                    border: dkColors['gray-700-dark'],
                    foreground: colors.neutral[100],
                    'muted-foreground': colors.neutral[400],
                },
                muted: colors.neutral[400],
                'heavy-metal': {
                    ...colors.neutral,
                    DEFAULT: dkColors['gray-800-dark'],
                    100: '#cccccc',
                    200: '#bfbfbf',
                    300: '#b0b0b0',
                    400: colors.neutral[400],
                    800: '#1c1c1c',
                    850: '#111111',
                },
                'outer-space': {
                    ...colors.neutral,
                    DEFAULT: dkColors['gray-800-dark'],
                    100: '#d8d8d8',
                    200: '#c4c4c4',
                    300: '#b4b4b4',
                    700: '#464646',
                    800: '#303030',
                    850: dkColors['gray-700-dark'],
                    900: dkColors['gray-800-dark'],
                },
                success: {
                    DEFAULT: 'oklch(81.199% 0.21286 150.43)',
                    50: 'oklch(94.241% 0.06038 158.29)',
                    100: 'oklch(92.351% 0.0819 157.87)',
                    200: 'oklch(88.995% 0.1209 156.56)',
                    300: 'oklch(85.751% 0.15657 154.88)',
                    400: 'oklch(83.255% 0.18729 152.88)',
                    500: 'oklch(81.199% 0.21286 150.43)',
                    600: 'oklch(70.211% 0.18984 149.72)',
                    700: 'oklch(56.135% 0.14911 150.19)',
                    800: 'oklch(40.792% 0.10476 150.91)',
                    900: 'oklch(24.184% 0.05582 152.49)',
                    950: 'oklch(14.75% 0.02671 160.13)',
                },
                accent: {
                    ...colors.neutral,
                    DEFAULT: colors.neutral[100],
                    500: colors.white,
                    600: colors.neutral[200],
                    700: colors.neutral[300],
                    900: colors.neutral[800],
                },
                destructive: {
                    DEFAULT: 'oklch(73.321% 0.26321 327.1)',
                    50: 'oklch(100% 0 none)',
                    100: 'oklch(98.649% 0.01179 325.67)',
                    200: 'oklch(91.008% 0.07816 325.51)',
                    300: 'oklch(84.08% 0.14565 326.37)',
                    400: 'oklch(78.019% 0.20967 326.45)',
                    500: 'oklch(73.321% 0.26321 327.1)',
                    600: 'oklch(69.433% 0.30783 327.38)',
                    700: 'oklch(63.075% 0.29011 327.38)',
                    800: 'oklch(51.151% 0.23484 327.4)',
                    900: 'oklch(38.481% 0.17603 327.43)',
                    950: 'oklch(31.567% 0.1435 327.16)',
                },
            },
            gridTemplateColumns: {
                // Grid template for TokenExtensions
                '12-ext': 'repeat(12, minmax(0, 1fr))',
            },
            keyframes: {
                'dropdown-menu': {
                    from: { opacity: '0' },
                    to: { opacity: '1' },
                },
                // Bottom-sheet drawer: slide up on open, down on close.
                'drawer-in': {
                    from: { transform: 'translateY(100%)' },
                    to: { transform: 'translateY(0)' },
                },
                'drawer-out': {
                    from: { transform: 'translateY(0)' },
                    to: { transform: 'translateY(100%)' },
                },
                // One-shot green blink over a copy tile the moment the copy lands.
                'copy-flash': {
                    '0%': { backgroundColor: 'rgba(29, 215, 155, 0.45)', borderColor: '#1dd79b' },
                    '100%': { backgroundColor: 'transparent', borderColor: 'transparent' },
                },
            },
            animation: {
                'copy-flash': 'copy-flash 0.6s ease-out',
                'drawer-in': 'drawer-in 0.15s ease-out',
                'drawer-out': 'drawer-out 0.125s ease-in forwards',
                'dropdown-menu': 'dropdown-menu 0.15s',
            },
        },

        screens: {
            // Tailwind reads a string screen as min-width, so a max-width screen needs the object form.
            'max-sm': { max: getScreenDim('sm', 0) },
            'max-md': { max: getScreenDim('md', 0) },
            xxs: getScreenDim('xxs'),
            // Flat (no +1): the navbar's rest insets below sm are arithmetic for a 375px row, and a pixel
            // up would drop an iPhone at 375 to the 320 numbers. Also keeps CSS in step with useBreakpoint.
            xs: getScreenDim('xs', 0),
            sm: getScreenDim('sm'),
            md: getScreenDim('md'),
            lg: getScreenDim('lg'),
            xl: getScreenDim('xl'),
            xxl: getScreenDim('xxl'),
            mobile: getScreenDim('sm'),
            tablet: getScreenDim('md'),
            laptop: getScreenDim('lg'),
            desktop: getScreenDim('xl'),
            landscape: { raw: '(orientation: landscape)' },
        },
    },
};

export default config;

// adjust breakpoint 1px up see previous layout on the "edge"
function getScreenDim(label: string, shift = 1) {
    const a = breakpoints.get(label);
    if (!a) throw new Error(`Unknown breakpoint: ${label}`);
    return `${a + shift}px`;
}
