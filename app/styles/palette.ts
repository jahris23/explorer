// Tailwind and canvas charts share these values.
export const palette = {
    accent: '#8aceb8',
    border: '#373737',
    canvas: '#000000',
    control: '#171717',
    danger: '#e7a39c',
    divider: '#262626',
    hover: '#b7e5d7',
    muted: '#a3a3a3',
    outline: '#525252',
    secondary: '#d4d4d4',
    series: '#64978a',
    success: '#a0bcb1',
    surface: '#0a0a0a',
    text: '#fafafa',
    warning: '#d9b685',
} as const;

export type Palette = Record<keyof typeof palette, string>;

export const lightPalette: Palette = {
    accent: '#085341',
    border: '#d4d4d4',
    canvas: '#ffffff',
    control: '#f5f5f5',
    danger: '#812822',
    divider: '#e5e5e5',
    hover: '#094b3d',
    muted: '#525252',
    outline: '#a3a3a3',
    secondary: '#404040',
    series: '#358672',
    success: '#16513f',
    surface: '#fafafa',
    text: '#0a0a0a',
    warning: '#663d1a',
};

export function themeColor(name: keyof Palette) {
    return `rgb(var(--ui-${name}))`;
}
