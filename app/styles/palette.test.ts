import { describe, expect, it } from 'vitest';

import { lightPalette, palette } from './palette';

function readChannel(hex: string, offset: number) {
    return parseInt(hex.slice(offset, offset + 2), 16);
}

function luminance(hex: string) {
    function linear(offset: number) {
        const channel = readChannel(hex, offset) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    }
    return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
}

function contrast(foreground: string, background: string) {
    const a = luminance(foreground);
    const b = luminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function tint(color: string, background: string) {
    const channels = [1, 3, 5].map(i => {
        const value = 0.9 * readChannel(background, i) + 0.1 * readChannel(color, i);
        return Math.round(value).toString(16).padStart(2, '0');
    });
    return `#${channels.join('')}`;
}

describe.each([
    ['dark', palette],
    ['light', lightPalette],
] as const)('%s palette', (_, theme) => {
    it.each(['canvas', 'surface', 'control'] as const)('should preserve contrast on %s', surface => {
        const background = theme[surface];
        const text = ['text', 'secondary', 'muted', 'link', 'program', 'accent', 'hover'] as const;
        for (const role of text) {
            expect(contrast(theme[role], background), role).toBeGreaterThanOrEqual(4.5);
        }
        for (const role of ['success', 'danger', 'warning', 'info'] as const) {
            const color = theme[role];
            expect(contrast(color, background), role).toBeGreaterThanOrEqual(4.5);
            expect(contrast(color, tint(color, background)), role).toBeGreaterThanOrEqual(4.5);
        }
        for (const role of ['series', 'outline'] as const) {
            expect(contrast(theme[role], background), role).toBeGreaterThanOrEqual(3);
        }
    });
});
