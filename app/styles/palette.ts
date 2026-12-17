// Tailwind and canvas charts share these values.
export const palette = {
    accent: '#82cfb9',
    border: '#343b3c',
    canvas: '#06090a',
    control: '#191f20',
    danger: '#f0a19a',
    divider: '#232a2b',
    hover: '#b7e5d9',
    info: '#a5bfe2',
    link: '#a2c9c0',
    muted: '#a3aead',
    outline: '#657272',
    program: '#b8afcf',
    secondary: '#d1d8d7',
    series: '#639e92',
    success: '#98cda5',
    surface: '#0e1213',
    text: '#f4f7f6',
    warning: '#dfb87e',
} as const;

export type Palette = Record<keyof typeof palette, string>;

export const lightPalette: Palette = {
    accent: '#00614d',
    border: '#cbd5d3',
    canvas: '#fbfdfc',
    control: '#e9efed',
    danger: '#922e2a',
    divider: '#dfe6e4',
    hover: '#104a40',
    info: '#345881',
    link: '#325f58',
    muted: '#515e5d',
    outline: '#788885',
    program: '#5e5079',
    secondary: '#384342',
    series: '#357f71',
    success: '#225b39',
    surface: '#f3f7f5',
    text: '#101616',
    warning: '#744812',
};

// Categorical charts reserve the accent for the highlighted value.
export function categoryColors(theme: Palette) {
    return [theme.info, theme.warning, theme.program, theme.secondary];
}

export function themeColor(name: keyof Palette) {
    return `rgb(var(--ui-${name}))`;
}
