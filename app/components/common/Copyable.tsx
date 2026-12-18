'use client';

import { getOwn } from '@shared/lib/object';
import { type ReactNode, useEffect, useState } from 'react';
import { CheckCircle, Copy, Loader, XCircle } from 'react-feather';

import { useCopyToClipboard } from '@/app/shared/lib/useCopyToClipboard';

type CopyableProps = {
    text: string | null;
    noun?: string | undefined;
    children?: ReactNode;
};

// Inline copy affordance: a small glyph that sits next to `children`. For a standalone labeled copy
// button (e.g. drawer footer actions) use `CopyButton` instead.
export function Copyable({ text, children, noun = 'value' }: CopyableProps) {
    const [clipboardState, copy] = useCopyToClipboard(1000);
    const [loading, setLoading] = useState(false);

    const handleClick = () => {
        if (typeof text !== 'string') {
            setLoading(true);
            return;
        }
        copy(text);
    };

    useEffect(() => {
        if (loading && typeof text === 'string') {
            copy(text);
            setLoading(false);
        }
    }, [text, loading, copy]);

    const state = loading ? 'loading' : clipboardState;
    const { Icon, label } = getOwn(
        {
            copied: { Icon: CheckCircle, label: `Copied ${noun}` },
            copy: { Icon: Copy, label: `Copy ${noun}` },
            errored: { Icon: XCircle, label: 'Copy failed. Check clipboard permissions.' },
            loading: { Icon: Loader, label: 'Preparing to copy' },
        },
        state,
    );

    return (
        <>
            <span data-copy-icon="" className="relative inline-block h-[13px] w-5 shrink-0 align-middle text-xs">
                <button
                    type="button"
                    aria-label={label}
                    title={label}
                    aria-busy={loading}
                    className="icon-action absolute -left-1 top-1/2 -translate-y-1/2"
                    onClick={event => {
                        event.stopPropagation();
                        handleClick();
                    }}
                >
                    <Icon
                        aria-hidden
                        size="0.875rem"
                        className={
                            state === 'copied' ? 'text-success' : state === 'errored' ? 'text-dk-danger' : undefined
                        }
                    />
                </button>
            </span>
            {children}
        </>
    );
}
