import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/app/components/shared/utils';

// Two axes: `variant` is the semantic colour; `appearance` is `filled` (solid) or `outlined`
// (transparent/tinted). Colours are wired per pair via compoundVariants below.
// Base keeps `mb-6`; callers managing their own spacing pass `!mb-0`.
const alertVariants = cva(['relative', 'mb-6', 'rounded-dk', 'border', 'border-solid', 'px-4', 'py-3', 'text-sm'], {
    compoundVariants: [
        {
            appearance: 'filled',
            class: 'text-neutral-950 [&_a]:text-inherit [&_a]:underline',
            variant: ['danger', 'info', 'scam', 'success', 'warning'],
        },
        {
            appearance: 'filled',
            class: 'border-dk-danger bg-dk-danger',
            variant: ['danger', 'scam'],
        },
        { appearance: 'filled', class: 'border-transparent', variant: 'default' },
        {
            appearance: 'filled',
            class: 'border-dk-info bg-dk-info',
            variant: 'info',
        },
        {
            appearance: 'filled',
            class: 'border-dk-success-on-dark bg-dk-success-on-dark',
            variant: 'success',
        },
        {
            appearance: 'filled',
            class: 'border-dk-warning-on-dark bg-dk-warning-on-dark',
            variant: 'warning',
        },
        { appearance: 'outlined', class: 'border-dk-danger text-dk-danger', variant: ['danger', 'scam'] },
        { appearance: 'outlined', class: 'border-outer-space-800', variant: 'default' },
        {
            appearance: 'outlined',
            class: cn('border-outer-space-800 bg-dk-gray-800-dark text-dark-foreground', '[&_a]:underline'),
            variant: 'info',
        },
        { appearance: 'outlined', class: 'border-dk-success-on-dark text-dk-success-on-dark', variant: 'success' },
        {
            appearance: 'outlined',
            class: cn(
                'border-dk-warning-on-dark/25 bg-dk-warning-on-dark/10 text-dk-warning-on-dark',
                '[&_a]:text-inherit [&_a]:underline',
            ),
            variant: 'warning',
        },
    ],
    defaultVariants: { appearance: 'filled', variant: 'default' },
    variants: {
        // Every colour (and the outlined background) comes from the compoundVariants above.
        appearance: { filled: '', outlined: '' },
        variant: { danger: '', default: '', info: '', scam: '', success: '', warning: '' },
    },
});

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
    /** Optional leading icon rendered to the left of the content (e.g. a react-feather glyph). */
    icon?: React.ReactNode;
}

// Urgent variants get role="alert" (assertive live region); polite ones get role="status"; default has no role.
const roleByVariant: Record<NonNullable<AlertProps['variant']>, 'alert' | 'status' | undefined> = {
    danger: 'alert',
    default: undefined,
    info: 'status',
    scam: 'alert',
    success: 'status',
    warning: 'alert',
};

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
    ({ appearance, className, icon, variant, children, ...props }, ref) => (
        <div
            ref={ref}
            role={roleByVariant[variant ?? 'default']}
            className={cn(alertVariants({ appearance, variant }), className)}
            {...props}
        >
            {icon != undefined ? (
                <div className="flex items-start gap-2.5">
                    <span className="alert-icon mt-[2px] flex shrink-0 items-center" aria-hidden="true">
                        {icon}
                    </span>
                    <div className="min-w-0 flex-1">{children}</div>
                </div>
            ) : (
                children
            )}
        </div>
    ),
);
Alert.displayName = 'Alert';

export { Alert, alertVariants };
