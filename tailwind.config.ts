import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';
import plugin from 'tailwindcss/plugin';
import tailwindcssAnimate from 'tailwindcss-animate';

import { lightPalette, type Palette, palette as darkPalette, themeColor } from './app/styles/palette';

// RGB channels keep Tailwind opacity modifiers working in both themes.
function channels(colors: Palette) {
    return Object.fromEntries(
        Object.entries(colors).map(([name, hex]) => [
            `--ui-${name}`,
            [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16)).join(' '),
        ]),
    );
}

const neutral = {
    50: themeColor('text'),
    100: themeColor('text'),
    200: themeColor('secondary'),
    300: themeColor('muted'),
    400: themeColor('muted'),
    500: themeColor('muted'),
    600: themeColor('muted'),
    700: themeColor('outline'),
    800: themeColor('border'),
    900: themeColor('surface'),
    950: themeColor('canvas'),
};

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
const dkSpacer = '1.5rem';
export const dkColors = {
    white: themeColor('text'),
    black: '#232323',
    'black-dark': themeColor('canvas'),
    'gray-100': '#f9fdfc', // light — unused at runtime; rename when light theme lands
    'gray-200': '#f1f8f6', // light — unused at runtime
    'gray-300': '#e5ebe9', // light — unused at runtime
    'gray-400': '#c6e6de', // light — unused at runtime
    'gray-500': '#abd5c6', // light — unused at runtime
    'gray-600': themeColor('muted'),
    'gray-700': themeColor('muted'),
    'gray-800': '#387462', // light — unused at runtime
    'gray-900': '#1b4e3f', // light — unused at runtime
    'gray-600-dark': '#3a3a3a',
    'gray-700-dark': themeColor('divider'),
    'gray-800-dark': themeColor('surface'),
    'gray-900-dark': themeColor('control'),
    primary: '#42ba96', // light — unused at runtime; dark uses `primary-on-dark`
    'primary-dark': themeColor('accent'),
    'primary-on-dark': themeColor('accent'),
    success: '#19be56', // light — unused at runtime; dark uses `success-on-dark`
    'success-on-dark': themeColor('success'),
    info: themeColor('secondary'), // shared light+dark
    warning: '#d83aeb', // light — unused at runtime; dark uses `warning-on-dark`
    'warning-on-dark': themeColor('warning'),
    danger: themeColor('danger'), // shared light+dark
    'rainbow-1': '#fa62fc',
    'rainbow-2': '#be84e8',
    'rainbow-3': '#79abd2',
    'rainbow-4': '#38d0bd',
    'rainbow-5': '#1dd79b',
    'popover-bg': themeColor('surface'),
    'popover-border': 'rgba(255,255,255,0.1)',
    'input-placeholder-dark': themeColor('muted'),
};

const config: Config = {
    content: ['./app/**/*.{ts,tsx}'],
    plugins: [
        tailwindcssAnimate,
        plugin(({ addBase, addUtilities }) => {
            addBase({
                ':root': { ...channels(darkPalette), colorScheme: 'dark' },
                '[data-theme="light"]': { ...channels(lightPalette), colorScheme: 'light' },
            });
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
                active: `0 0 0 0.15rem ${themeColor('accent')}`,
                'active-sm': `0 0 0 1px ${themeColor('accent')}`,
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
                section: 'var(--section-gap)',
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
                white: themeColor('text'),
                green: { 400: themeColor('success') },
                red: { 400: themeColor('danger'), 500: themeColor('danger') },
                orange: { 400: themeColor('warning') },
                amber: {
                    100: themeColor('warning'),
                    200: themeColor('warning'),
                    300: themeColor('warning'),
                    400: themeColor('warning'),
                },
                yellow: { 500: themeColor('warning') },
                neutral,
                gray: neutral,
                dark: {
                    accent: themeColor('accent'),
                    'accent-hover': themeColor('hover'),
                    background: themeColor('canvas'),
                    border: themeColor('divider'),
                    foreground: themeColor('text'),
                    'muted-foreground': themeColor('muted'),
                },
                muted: themeColor('muted'),
                'heavy-metal': {
                    ...neutral,
                    DEFAULT: themeColor('surface'),
                    800: themeColor('control'),
                    850: themeColor('canvas'),
                },
                'outer-space': {
                    ...neutral,
                    DEFAULT: themeColor('surface'),
                    850: themeColor('divider'),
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
                    ...colors.emerald,
                    DEFAULT: themeColor('accent'),
                    500: themeColor('hover'),
                    600: themeColor('accent'),
                    700: themeColor('series'),
                    900: 'rgb(var(--ui-accent) / 0.1)',
                    950: themeColor('canvas'),
                },
                destructive: {
                    DEFAULT: themeColor('danger'),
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
                'copy-flash': {
                    '0%': { backgroundColor: 'rgb(var(--ui-accent) / 0.25)', borderColor: themeColor('accent') },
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
