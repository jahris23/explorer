// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import { toggleTheme } from '../theme';

describe('Explorer theme', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        delete document.documentElement.dataset['theme'];
    });

    it('should save the selected theme when switching in either direction', () => {
        const setItem = vi.fn();
        vi.stubGlobal('localStorage', { setItem });
        document.documentElement.dataset['theme'] = 'light';

        toggleTheme();
        expect(document.documentElement.dataset['theme']).toBe('dark');
        expect(setItem).toHaveBeenLastCalledWith('explorer:theme', 'dark');

        toggleTheme();
        expect(document.documentElement.dataset['theme']).toBe('light');
        expect(setItem).toHaveBeenLastCalledWith('explorer:theme', 'light');
    });

    it('should still switch when storage is disabled', () => {
        vi.stubGlobal('localStorage', undefined);

        toggleTheme();
        expect(document.documentElement.dataset['theme']).toBe('dark');
    });
});
