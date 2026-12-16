// Tailwind and canvas charts share these values.
export const palette = {
    accent: '#85d2ba',
    border: '#373737',
    canvas: '#000000',
    control: '#171717',
    danger: '#e7a39c',
    divider: '#262626',
    hover: '#b2e8d7',
    muted: '#a3a3a3',
    outline: '#525252',
    secondary: '#d4d4d4',
    series: '#609886',
    success: '#9cc7b8',
    surface: '#0a0a0a',
    text: '#fafafa',
    warning: '#d9b685',
} as const;

export type Palette = Record<keyof typeof palette, string>;

export const lightPalette: Palette = {
    accent: '#00614d',
    border: '#d4d4d4',
    canvas: '#ffffff',
    control: '#f5f5f5',
    danger: '#812822',
    divider: '#e5e5e5',
    hover: '#034939',
    muted: '#525252',
    outline: '#a3a3a3',
    secondary: '#404040',
    series: '#31816b',
    success: '#205b4a',
    surface: '#fafafa',
    text: '#0a0a0a',
    warning: '#663d1a',
};

export function themeColor(name: keyof Palette) {
    return `rgb(var(--ui-${name}))`;
}
