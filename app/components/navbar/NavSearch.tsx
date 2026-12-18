'use client';

import { cn } from '@components/shared/utils';
import { useHotkeys } from '@mantine/hooks';
import React, { type ReactNode, type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Search, X } from 'react-feather';

const BELOW_DOCK =
    'max-sm:[&_kbd]:hidden max-sm:[&_[data-search-frame]]:!pr-[38px] max-sm:[&_[data-search-frame]>button]:!hidden';

const STRIP_SEARCH_FRAME =
    '[&_[data-search-frame]]:!border-0 [&_[data-search-frame]]:!bg-transparent [&_[data-search-frame]>svg]:!text-white';

const ALIGN_SEARCH_PANEL =
    '[&_[data-search-panel]]:!-ml-px [&_[data-search-panel]]:!w-[calc(var(--radix-popover-trigger-width)+2px)]';

const FILL_SEARCH_HEIGHT = '[&>div]:h-full [&_[cmdk-root]]:h-full [&_[data-search-frame]]:!h-full';

// Keep in step with the frame's duration-200.
const SLIDE_MS = 200;

export interface NavSearchProps {
    children: ReactNode;
    dockClassName?: string;
    onOpenChange: (open: boolean) => void;
    open: boolean;
    restClassName?: string;
    slotRef?: RefObject<HTMLElement | null>;
}

export function NavSearch({ children, dockClassName, onOpenChange, open, restClassName, slotRef }: NavSearchProps) {
    const fieldRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const wasOpen = useRef(false);
    const [slotInsets, setSlotInsets] = useState<{ right: number; width: number } | undefined>(undefined);
    const [focused, setFocused] = useState(false);
    const [hasText, setHasText] = useState(false);
    // left/right animate only for SLIDE_MS after `open` flips. Animating them on every change made the
    // button trail the window edge while the window resized. Set during render, so the transition is
    // already on in the same style change that moves the field.
    const [sliding, setSliding] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);
    if (open !== prevOpen) {
        setPrevOpen(open);
        setSliding(true);
    }

    useEffect(() => {
        if (!sliding) return;
        const timer = setTimeout(() => setSliding(false), SLIDE_MS);
        return () => clearTimeout(timer);
    }, [open, sliding]);

    useEffect(() => {
        const slot = slotRef?.current;
        const row = slot?.offsetParent;
        if (!slot || !(row instanceof HTMLElement)) return;
        const measure = () => {
            // The slot is hidden from sm up; keep the last real position for when the window narrows again.
            if (!slot.offsetParent) return;
            setSlotInsets({
                right: row.clientWidth - slot.offsetLeft - slot.offsetWidth,
                width: slot.offsetWidth,
            });
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(row);
        observer.observe(slot);
        return () => observer.disconnect();
    }, [slotRef]);

    useEffect(() => {
        const field = fieldRef.current;
        if (!field) return;
        const sync = () => setHasText(Boolean(field.querySelector('input')?.value));
        sync();
        field.addEventListener('input', sync);
        return () => field.removeEventListener('input', sync);
    }, [open]);

    const clearOrClose = useCallback(() => {
        const input = fieldRef.current?.querySelector('input');
        if (!input?.value) {
            onOpenChange(false);
            return;
        }
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
    }, [onOpenChange]);

    const openNow = useCallback(() => {
        flushSync(() => onOpenChange(true));
        fieldRef.current?.querySelector('input')?.focus();
    }, [onOpenChange]);

    useEffect(() => {
        if (!open && wasOpen.current) toggleRef.current?.focus();
        wasOpen.current = open;
    }, [open]);

    useHotkeys(
        [
            ['/', openNow],
            ['mod+k', openNow],
        ],
        ['INPUT', 'TEXTAREA'],
    );

    return (
        <div
            ref={fieldRef}
            onKeyDown={event => {
                if (event.key === 'Escape') onOpenChange(false);
            }}
            onFocus={event => {
                if (!toggleRef.current?.contains(event.target)) setFocused(true);
            }}
            onBlur={event => {
                const next = event.relatedTarget;
                const stillLit = event.currentTarget.contains(next) && !toggleRef.current?.contains(next);
                if (!stillLit) setFocused(false);
                if (event.currentTarget.contains(next)) return;
                if (open && !fieldRef.current?.querySelector('input')?.value) onOpenChange(false);
            }}
            style={{
                // Fed to classes, not set as left/right, so sm:inset-auto still docks the field once the window widens.
                // Anchored to the right like the slot, so the button keeps up with a window resize between measurements.
                ...(slotInsets
                    ? ({
                          '--slot-left': `calc(100% - ${slotInsets.right + slotInsets.width}px)`,
                          '--slot-right': `${slotInsets.right}px`,
                      } as React.CSSProperties)
                    : undefined),
            }}
            className={cn(
                'absolute bottom-0 top-0 z-10 flex items-center overflow-hidden',
                sliding
                    ? 'motion-safe:transition-[left,right,background-color,border-color] motion-safe:duration-200'
                    : 'motion-safe:transition-[background-color,border-color] motion-safe:duration-100',
                'rounded-md border border-solid bg-heavy-metal-800 ease-out focus-within:ring-2 focus-within:ring-accent/30',
                open || focused ? 'border-accent' : 'border-outer-space-700 hover:border-outer-space-600',
                slotRef && !slotInsets && !restClassName && 'invisible',
                'sm:relative sm:inset-auto sm:h-[2.375rem] sm:min-w-0 sm:flex-1',
                dockClassName,
                open
                    ? 'left-4 right-4 [@media(max-width:328px)]:left-2 [@media(max-width:328px)]:right-2'
                    : slotInsets
                      ? 'left-[var(--slot-left)] right-[var(--slot-right)]'
                      : restClassName,
            )}
        >
            <div
                className={cn(
                    'relative min-w-0 flex-1 self-stretch',
                    FILL_SEARCH_HEIGHT,
                    STRIP_SEARCH_FRAME,
                    ALIGN_SEARCH_PANEL,
                    BELOW_DOCK,
                    open ? 'block' : 'hidden',
                    'sm:block',
                )}
            >
                {children}
            </div>

            <button
                ref={toggleRef}
                type="button"
                aria-label={open ? (hasText ? 'Clear search' : 'Close search') : 'Open search'}
                aria-expanded={open}
                onMouseDown={event => open && event.preventDefault()}
                onClick={() => (open ? clearOrClose() : openNow())}
                className={cn(
                    'absolute inset-y-0 right-0 z-10 flex w-9 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-white hover:text-heavy-metal-100 motion-safe:transition-colors',
                    'sm:hidden',
                )}
            >
                <span className="relative block h-[18px] w-[18px]">
                    <Search
                        size={18}
                        aria-hidden
                        className={cn(
                            'absolute inset-0 motion-safe:transition-opacity motion-safe:duration-100',
                            open ? 'opacity-0' : 'opacity-100',
                        )}
                    />
                    <X
                        size={18}
                        aria-hidden
                        className={cn(
                            'absolute inset-0 motion-safe:transition-opacity motion-safe:duration-100',
                            open ? 'opacity-100' : 'opacity-0',
                        )}
                    />
                </span>
            </button>
        </div>
    );
}
