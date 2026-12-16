import { describe, expect, it } from 'vitest';

import { lightPalette, palette } from './palette';

function luminance(hex: string) {
    function linear(offset: number) {
        const channel = parseInt(hex.slice(offset, offset + 2), 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    }
    return 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
}

describe.each([
    ['dark', palette],
    ['light', lightPalette],
] as const)('%s palette', (_, theme) => {
    it.each(['canvas', 'surface', 'control'] as const)('should preserve contrast on %s', surface => {
        const roles = [
            'text',
            'secondary',
            'muted',
            'accent',
            'hover',
            'success',
            'danger',
            'warning',
            'series',
        ] as const;
        for (const role of roles) {
            const a = luminance(theme[role]);
            const b = luminance(theme[surface]);
            const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            expect(contrast, role).toBeGreaterThanOrEqual(role === 'series' ? 3 : 4.5);
        }
    });
});
