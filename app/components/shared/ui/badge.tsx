// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/app/components/shared/utils';

// Keep existing size and spacing variants. Both layouts share status colours.
const badgeBase =
    'border-transparent [&_a]:text-inherit [&_a]:hover:text-inherit [&[href]]:hover:underline [&[href]]:focus-visible:underline';
const badgeVariants = cva(badgeBase, {
    compoundVariants: [
        // ===== ui="tw" =====
        {
            class: cn(
                'inline-flex items-center justify-center',
                // whitespace-normal (not nowrap): a tw badge whose text is wider than the space it
                // sits in wraps to a second line instead of overflowing. w-fit still shrinks it to
                // content when there's room.
                'px-1.5 py-0.5 font-medium w-fit whitespace-normal shrink-0',
                '[&_svg]:size-3 gap-1 [&_svg]:pointer-events-none',
            ),
            ui: 'tw',
        },
        { as: 'badge', class: 'rounded-md', ui: 'tw' },
        { as: 'link', class: 'rounded-sm', size: 'xs', ui: 'tw' },
        {
            as: 'link',
            class: 'py-0.5 px-2 text-[0.8125rem] leading-[1.75] rounded',
            size: 'sm',
            ui: 'tw',
        },
        { as: 'link', class: 'rounded-md', size: 'md', ui: 'tw' },
        { as: 'link', class: 'rounded-md', size: 'lg', ui: 'tw' },
        { class: 'text-lg', size: 'lg', ui: 'tw' },
        { class: 'text-md', size: 'md', ui: 'tw' },
        { class: 'text-sm', size: 'sm', ui: 'tw' },
        { class: 'text-xs', size: 'xs', ui: 'tw' },
        { class: 'shadow-active', status: 'active', ui: 'tw' },
        { class: 'text-neutral-200', variant: ['default', 'transparent'] },
        {
            class: 'bg-dk-success-on-dark/10 text-dk-success-on-dark',
            tone: ['original', 'soft'],
            variant: 'success',
        },
        { class: 'bg-dk-danger/10 text-dk-danger', tone: ['original', 'soft'], variant: ['danger', 'destructive'] },
        {
            class: 'bg-dk-warning-on-dark/10 text-dk-warning-on-dark',
            tone: ['original', 'soft'],
            variant: 'warning',
        },
        {
            class: 'bg-white/[0.06] text-outer-space-200',
            tone: ['original', 'soft'],
            variant: ['gray', 'secondary'],
        },
        { class: 'bg-dk-info/10 text-dk-info', tone: ['original', 'soft'], variant: 'info' },
        { class: 'text-dk-info', tone: ['plain', 'dot'], variant: 'info' },
        { class: 'text-dk-danger', tone: ['plain', 'dot'], variant: ['danger', 'destructive'] },
        { class: 'text-dk-success-on-dark', tone: 'plain', variant: 'success' },
        { class: 'text-outer-space-200 before:bg-dk-success-on-dark', tone: 'dot', variant: 'success' },
        { class: 'text-dk-warning-on-dark', tone: ['plain', 'dot'], variant: 'warning' },
        { class: 'before:bg-current', tone: 'dot', variant: ['warning', 'danger', 'destructive', 'info'] },
        { class: 'bg-dark-background text-outer-space-200', variant: 'dark' },
        { class: 'bg-dk-info text-neutral-950', tone: 'solid', variant: 'info' },
        { class: 'bg-dk-success-on-dark text-neutral-950', tone: 'solid', variant: 'success' },
        { class: 'bg-dk-danger text-neutral-950', tone: 'solid', variant: ['danger', 'destructive'] },
        { class: 'bg-dk-warning-on-dark text-neutral-950', tone: 'solid', variant: 'warning' },
        { class: 'bg-outer-space-200 text-neutral-950', tone: 'solid', variant: ['gray', 'secondary'] },

        // ===== ui="dashkit" =====
        {
            class: 'inline-block align-middle text-center whitespace-nowrap font-normal leading-4 empty:hidden',
            tone: ['original', 'soft', 'solid'],
            ui: 'dashkit',
        },
        {
            class: 'inline-flex items-center gap-1.5 whitespace-nowrap text-xs leading-5 before:size-1.5 before:rounded-full',
            tone: 'dot',
            ui: 'dashkit',
        },
        { class: 'whitespace-nowrap text-dk-sm font-medium leading-5', tone: 'plain', ui: 'dashkit' },
        { class: 'text-xs', size: ['xs', 'md', 'lg'], tone: ['original', 'soft', 'solid'], ui: 'dashkit' },
        { class: 'text-[0.6875rem]', size: 'sm', ui: 'dashkit' },
        { baseline: false, class: 'py-px', tone: ['original', 'soft', 'solid'], ui: 'dashkit' },
        { baseline: true, class: 'pt-0.5', ui: 'dashkit' },
        { class: 'px-1.5 rounded', pill: false, tone: ['original', 'soft', 'solid'], ui: 'dashkit' },
        { class: 'rounded-[50rem] px-[0.6em]', pill: true, ui: 'dashkit' },
    ],
    defaultVariants: {
        as: 'badge',
        baseline: false,
        pill: false,
        size: 'xs',
        status: 'inactive',
        tone: 'original',
        ui: 'tw',
        variant: 'default',
    },
    variants: {
        as: { badge: '', link: '' },
        baseline: { false: '', true: '' },
        pill: { false: '', true: '' },
        size: { lg: '', md: '', sm: '', xs: '' },
        status: { active: '', inactive: '' },
        tone: { dot: '', original: '', plain: '', soft: '', solid: '' },
        ui: { dashkit: '', tw: '' },
        variant: {
            danger: '',
            dark: '',
            default: '',
            destructive: '',
            gray: '',
            info: '',
            secondary: '',
            success: '',
            transparent: '',
            warning: '',
        },
    },
});

function Badge({
    className,
    as,
    baseline,
    pill,
    size,
    status,
    tone,
    ui,
    variant,
    asChild = false,
    ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot : 'span';

    return (
        <Comp
            data-slot="badge"
            data-variant={variant ?? 'default'}
            className={cn(
                badgeVariants({ as, baseline, pill, size, status, tone: tone ?? 'soft', ui: ui ?? 'tw', variant }),
                className,
            )}
            {...props}
        />
    );
}

export { Badge, badgeVariants };
