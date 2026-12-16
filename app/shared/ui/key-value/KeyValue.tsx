import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';

import { cn } from '@/app/components/shared/utils';
import { ROW_PADDING } from '@/app/shared/ui/spacing';

export const LABEL_WIDTH = 'w-[clamp(5.25rem,20%,15rem)]';

const rowVariants = cva('flex flex-row border-0 border-solid border-outer-space-850', {
    compoundVariants: [{ class: 'border-b last:border-b-0', density: ['compact', 'flat'], divider: true }],
    defaultVariants: { align: 'baseline', density: 'comfortable', divider: true },
    variants: {
        align: {
            baseline: 'items-baseline',
            center: 'items-center',
            start: 'items-start',
        },
        density: {
            // Leave room for the copy icon in the gutter so values share a left edge.
            comfortable: `gap-8 has-[[data-copy-icon]]:gap-3 ${ROW_PADDING} focus-within:bg-heavy-metal-800 [@media(hover:hover)]:hover:bg-heavy-metal-800`,
            compact: 'gap-2 py-1',
            flat: 'gap-2',
        },
        divider: {
            false: '',
            true: '',
        },
    },
});

const LABEL_CLASS = 'min-w-0 flex-none text-sm leading-5 text-outer-space-300 [overflow-wrap:normal]';

export function KeyValue({
    label,
    trailing,
    labelWidth = LABEL_WIDTH,
    align = 'baseline',
    density = 'comfortable',
    divider = true,
    className,
    valueClassName,
    children,
    ...rest
}: {
    label: React.ReactNode;
    trailing?: React.ReactNode;
    labelWidth?: string;
    className?: string | undefined;
    valueClassName?: string | undefined;
    children: React.ReactNode;
} & VariantProps<typeof rowVariants> &
    Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'className'>) {
    return (
        <div className={cn(rowVariants({ align, density, divider }), className)} {...rest}>
            <div className={cn(LABEL_CLASS, labelWidth)}>{label}</div>
            <div
                className={cn(
                    'flex min-w-0 flex-1 text-sm font-[450] tabular-nums [overflow-wrap:anywhere]',
                    valueClassName,
                )}
            >
                {children}
            </div>
            {trailing}
        </div>
    );
}
