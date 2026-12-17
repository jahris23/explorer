'use client';

import { getOwn } from '@shared/lib/object';
import { cva } from 'class-variance-authority';
import { createContext, forwardRef, type ReactNode, useContext } from 'react';

import { CollapsibleSection } from '@/app/components/shared/ui/collapsible-section';
import { cn } from '@/app/components/shared/utils';

// Shared responsive "list card": a ruled table on desktop that becomes a stack of per-item cards on
// mobile. `DataListCard` owns the outer frame, `DataListRow` owns each row's chrome; the inner row
// layout (grid / flex / KeyValue) stays with the caller. Breakpoint is a prop (both variants ship as
// static strings) because Tailwind's JIT can't interpolate `${bp}:` — `lg` for address/tx/inspector,
// `md` for the block grids.
export type ListBreakpoint = 'md' | 'lg';

const ROW_CHROME: Record<ListBreakpoint, string> = {
    lg: 'lg:mb-0 lg:bg-transparent lg:row-stripe',
    md: 'md:mb-0 md:bg-transparent md:row-stripe',
};

const listFrame = cva('bg-dark-background', {
    variants: { stickyHeader: { false: 'overflow-hidden', true: 'overflow-clip' } },
});

const BreakpointContext = createContext<ListBreakpoint>('lg');

export function DataListCard({
    id,
    title,
    actions,
    belowTitle,
    collapsible = true,
    defaultExpanded,
    breakpoint = 'lg',
    header,
    stickyHeader = false,
    footer,
    className,
    titleClassName,
    sectionClassName,
    children,
}: {
    id?: string;
    title: ReactNode;
    actions?: ReactNode;
    belowTitle?: ReactNode;
    collapsible?: boolean;
    defaultExpanded?: boolean;
    breakpoint?: ListBreakpoint;
    /** Desktop column-header row, rendered above the rows (caller sets its own `hidden <bp>:grid`). */
    header?: ReactNode;
    stickyHeader?: boolean;
    footer?: ReactNode;
    className?: string;
    titleClassName?: string;
    sectionClassName?: string;
    children: ReactNode;
}) {
    return (
        <BreakpointContext.Provider value={breakpoint}>
            <CollapsibleSection
                id={id}
                title={title}
                actions={actions}
                belowTitle={belowTitle}
                collapsible={collapsible}
                stickyHeader={stickyHeader}
                defaultExpanded={defaultExpanded}
                className={cn(listFrame({ stickyHeader }), className)}
                titleClassName={titleClassName}
                sectionClassName={sectionClassName}
            >
                {header ? (
                    <div role="table" aria-label={typeof title === 'string' ? title : undefined}>
                        {header}
                        {children}
                    </div>
                ) : (
                    children
                )}
                {footer}
            </CollapsibleSection>
        </BreakpointContext.Provider>
    );
}

export const DataListRow = forwardRef<
    HTMLDivElement,
    {
        className?: string;
        role?: 'row';
        onClick?: React.MouseEventHandler<HTMLDivElement> | undefined;
        children: ReactNode;
    }
>(function DataListRow({ className, role, onClick, children }, ref) {
    const breakpoint = useContext(BreakpointContext);
    return (
        <div
            ref={ref}
            role={role}
            onClick={onClick}
            className={cn(
                'data-row mb-2 bg-outer-space-900 tabular-nums last:mb-0',
                getOwn(ROW_CHROME, breakpoint),
                className,
            )}
        >
            {children}
        </div>
    );
});
