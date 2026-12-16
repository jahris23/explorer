import type { CSSProperties } from 'react';

export function focusRuleStyle(lit: boolean): CSSProperties {
    return {
        borderColor: lit ? 'var(--accent)' : undefined,
        transitionDuration: lit ? '100ms' : '400ms',
        transitionProperty: 'border-color',
    };
}

export const FOCUS_RULE_CLASSES = 'focus-visible:outline-none';

export function isKeyboardFocus(target: EventTarget & Element): boolean {
    return target.matches(':focus-visible');
}
