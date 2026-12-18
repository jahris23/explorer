import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cnPrefixed } from '@/app/components/shared/utils';

const pageHeaderClassName = 'mb-section flex flex-col gap-1.5';

const pageTitleVariants = cva('page-title', {
    defaultVariants: { size: 'default' },
    variants: {
        size: {
            default: 'text-[1.75rem] md:text-[2.25rem]',
            sm: 'text-xl md:text-2xl',
        },
    },
});

export interface PageHeaderProps
    extends Omit<React.HTMLAttributes<HTMLElement>, 'title'>, VariantProps<typeof pageTitleVariants> {
    /** Small uppercased label above the title (e.g. "Details"). Omitted when not provided. */
    eyebrow?: React.ReactNode;
    title: React.ReactNode;
}

export function RecordId({ value }: { value: string | number }) {
    if (typeof value === 'number') {
        return <span className="font-normal tabular-nums text-muted">{value.toLocaleString('en-US')}</span>;
    }
    if (value.length < 11) return undefined;
    return (
        <span
            className="ml-1 whitespace-nowrap font-mono text-[0.6em] font-normal tracking-normal text-muted"
            aria-hidden
        >
            {value.slice(0, 5)}…{value.slice(-5)}
        </span>
    );
}

const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
    ({ children, className, eyebrow, size, title, ...props }, ref) => (
        <header ref={ref} className={cnPrefixed(pageHeaderClassName, className)} {...props}>
            {eyebrow != undefined && eyebrow !== false && <span className="eyebrow">{eyebrow}</span>}
            <h1 className={pageTitleVariants({ size })}>{title}</h1>
            {children}
        </header>
    ),
);
PageHeader.displayName = 'PageHeader';

export { PageHeader, pageTitleVariants };
