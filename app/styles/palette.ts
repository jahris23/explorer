// Tailwind and canvas charts share these values.
export const palette = {
    accent: '#83ceba',
    border: '#303839',
    canvas: '#070a0b',
    control: '#1a2122',
    danger: '#f79e93',
    divider: '#202829',
    hover: '#bce9dc',
    info: '#9ebee4',
    link: '#9fc9c0',
    moss: '#c4cd8a',
    muted: '#9ba8a7',
    outline: '#687776',
    program: '#b8b0d7',
    rose: '#d49ab6',
    secondary: '#cdd6d5',
    series: '#609c90',
    success: '#92d2a4',
    surface: '#101516',
    text: '#f3f6f5',
    warning: '#e5bb80',
} as const;

export type Palette = Record<keyof typeof palette, string>;

export const lightPalette: Palette = {
    accent: '#006450',
    border: '#cfd9d7',
    canvas: '#fcfdfd',
    control: '#e8efed',
    danger: '#9d352e',
    divider: '#e2e9e7',
    hover: '#104a40',
    info: '#305b89',
    link: '#32645d',
    moss: '#727b25',
    muted: '#566564',
    outline: '#738380',
    program: '#605184',
    rose: '#ad537c',
    secondary: '#34403f',
    series: '#387f73',
    success: '#206039',
    surface: '#f2f6f5',
    text: '#111819',
    warning: '#744812',
};

// Categorical charts reserve the accent for the highlighted value.
export function categoryColors(theme: Palette) {
    return [theme.info, theme.warning, theme.program, theme.secondary, theme.rose, theme.moss, theme.muted];
}

export function themeColor(name: keyof Palette) {
    return `rgb(var(--ui-${name}))`;
}
