import 'client-only';

import { useSyncExternalStore } from 'react';

import { lightPalette, palette } from './palette';

function subscribe(redraw: () => void) {
    const observer = new MutationObserver(redraw);
    observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
}

export function currentPalette() {
    return document.documentElement.dataset['theme'] === 'light' ? lightPalette : palette;
}

// Canvas charts need resolved colours when the CSS theme changes.
export function usePalette() {
    return useSyncExternalStore(subscribe, currentPalette, () => palette);
}
