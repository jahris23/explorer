// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
'use client';

import type { Address } from '@solana/kit';
import Link from 'next/link';
import { Check, Copy, XCircle } from 'react-feather';

import { cn } from '@/app/components/shared/utils';
import { useCopyToClipboard } from '@/app/shared/lib/useCopyToClipboard';
import { LINK_CLASS_NAME } from '@/app/shared/ui/link-class-name';
import { useClusterPath } from '@/app/utils/url';

type Truncate = { head: number; tail: number };

type Props = {
    address: Address;
    /** Replace the middle of the address with an ellipsis, keeping `head`/`tail` chars on each side. */
    truncate?: Truncate;
    className?: string;
    'aria-label'?: string;
};

export function AddressLink({ address, truncate, className, 'aria-label': ariaLabel }: Props) {
    const href = useClusterPath({ pathname: `/address/${address}` });
    const displayText = truncate ? abbreviateAddress(address, truncate) : address;

    return (
        <span className={cn('inline-flex items-center gap-1 font-mono text-dk-sm', className)}>
            <CopyButton text={address} />
            <Link
                href={href}
                className={cn('inline-flex min-h-6 items-center', LINK_CLASS_NAME)}
                aria-label={ariaLabel ?? `Open address ${address}`}
                title={truncate ? address : undefined}
            >
                {displayText}
            </Link>
        </span>
    );
}

export function abbreviateAddress(address: string, { head, tail }: Truncate): string {
    if (address.length <= head + tail + 1) return address;
    return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

function CopyButton({ text }: { text: string }) {
    const [state, copy] = useCopyToClipboard();
    const Icon = state === 'copied' ? Check : state === 'errored' ? XCircle : Copy;

    return (
        <button
            type="button"
            onClick={() => copy(text)}
            className={cn(
                'icon-action',
                state === 'copied' && 'text-dark-accent',
                state === 'errored' && 'text-destructive',
            )}
            aria-label={state === 'copied' ? 'Copied' : 'Copy address'}
        >
            <Icon size={14} />
        </button>
    );
}
