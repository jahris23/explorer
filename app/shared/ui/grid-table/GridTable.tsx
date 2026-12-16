import { cva, type VariantProps } from 'class-variance-authority';
import React, { type ReactNode } from 'react';

import { CollapsibleSection } from '@/app/components/shared/ui/collapsible-section';
import { cn } from '@/app/components/shared/utils';
import { Card } from '@/app/shared/ui/Card';
import { DataState } from '@/app/shared/ui/DataState';
import { ROW_PADDING } from '@/app/shared/ui/spacing';

type CellVariants = Omit<VariantProps<typeof cellVariants>, 'role'>;

export type GridTableColumn<T> = {
    header: ReactNode;
    // Falls back to `header` when the row stacks into labelled fields below `md` (see `mobile="stack"`).
    mobileLabel?: ReactNode;
    // Dropped from the stacked layout, e.g. a column whose content is folded into another field on mobile.
    hideOnMobile?: boolean;
    cell?: CellVariants;
    cellClassName?: string;
    render: (row: T) => ReactNode;
    // Overrides `render` in the stacked layout, e.g. to inline a hidden column's content.
    mobileRender?: (row: T) => ReactNode;
};

export type GridTableProps<T> = {
    ariaLabel: string;
    gridTemplate: string;
    columns: ReadonlyArray<GridTableColumn<T>>;
    rows: ReadonlyArray<T>;
    getRowKey: (row: T, index: number) => React.Key;
    empty?: ReactNode;
    className?: string;
    mobileLabelWidth?: string;
    stickyHeader?: boolean;
    // `grid` (default) keeps the single grid on every breakpoint. `stack` drops each row into labelled
    // fields below `md` so tables too wide for a phone reflow instead of scrolling horizontally.
    mobile?: 'grid' | 'stack';
};

const gridFrame = cva('w-full text-sm tabular-nums text-white', {
    variants: { stickyHeader: { false: 'overflow-x-auto', true: 'overflow-clip rounded-[inherit]' } },
});

const gridRow = cva('col-span-full grid grid-cols-subgrid', {
    compoundVariants: [
        {
            class: 'sticky top-[var(--sticky-header-height,0px)] z-[1] bg-dark-background',
            header: true,
            stickyHeader: true,
        },
        {
            class: '[&_:focus-visible]:scroll-mt-[calc(var(--sticky-header-height,0px)+3rem)]',
            header: false,
            stickyHeader: true,
        },
    ],
    defaultVariants: { header: false },
    variants: {
        header: { false: 'data-row row-stripe', true: '' },
        stickyHeader: { false: '', true: '' },
    },
});

const cellVariants = cva(`flex ${ROW_PADDING}`, {
    defaultVariants: { font: 'sans', justify: 'start', role: 'body', shrink: false, wrap: 'normal' },
    variants: {
        font: { mono: 'font-mono', sans: '' },
        justify: { center: 'justify-center', start: '' },
        role: {
            body: 'items-start',
            header: 'column-heading table-rule items-center whitespace-nowrap',
        },
        shrink: { false: '', true: 'min-w-0' },
        wrap: { break: 'break-all', normal: '', nowrap: 'whitespace-nowrap' },
    },
});

export function GridTable<T>({
    ariaLabel,
    gridTemplate,
    columns,
    rows,
    getRowKey,
    empty = 'No data',
    className,
    mobile = 'grid',
    mobileLabelWidth = 'w-[clamp(6rem,35%,11rem)]',
    stickyHeader = false,
}: GridTableProps<T>) {
    const grid = (
        <div className={cn(gridFrame({ stickyHeader }), mobile === 'stack' && 'hidden md:block', className)}>
            <div role="table" aria-label={ariaLabel} className={cn('grid min-w-full', gridTemplate)}>
                <div role="row" className={gridRow({ header: true, stickyHeader })}>
                    {columns.map((column, index) => (
                        <div key={index} role="columnheader" className={cellVariants({ role: 'header' })}>
                            {column.header}
                        </div>
                    ))}
                </div>
                {rows.length > 0 ? (
                    rows.map((row, rowIndex) => (
                        <div key={getRowKey(row, rowIndex)} role="row" className={gridRow({ stickyHeader })}>
                            {columns.map((column, index) => (
                                <div
                                    key={index}
                                    role="cell"
                                    className={cn(cellVariants({ ...column.cell, role: 'body' }), column.cellClassName)}
                                >
                                    {column.render(row)}
                                </div>
                            ))}
                        </div>
                    ))
                ) : (
                    <div role="row" className="contents">
                        <div role="cell" className="col-span-full">
                            {empty != undefined && <DataState density="compact">{empty}</DataState>}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    if (mobile !== 'stack') return grid;

    return (
        <>
            {grid}
            <div role="table" aria-label={ariaLabel} className="text-sm tabular-nums text-white md:hidden">
                {rows.length > 0 ? (
                    rows.map((row, rowIndex) => (
                        <div
                            key={getRowKey(row, rowIndex)}
                            role="row"
                            className={cn('data-row row-stripe flex flex-col gap-1', ROW_PADDING)}
                        >
                            {columns
                                .filter(column => !column.hideOnMobile)
                                .map((column, index) => (
                                    <div key={index} className="flex items-start gap-2">
                                        <span role="rowheader" className={cn('field-label shrink-0', mobileLabelWidth)}>
                                            {column.mobileLabel ?? column.header}
                                        </span>
                                        <div role="cell" className="min-w-0 flex-1">
                                            {(column.mobileRender ?? column.render)(row)}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    ))
                ) : (
                    <div role="row" className="contents">
                        <div role="cell">{empty != undefined && <DataState density="compact">{empty}</DataState>}</div>
                    </div>
                )}
            </div>
        </>
    );
}

export function GridTableCard<T>({
    id,
    title,
    actions,
    collapsible,
    defaultExpanded,
    footer,
    ...grid
}: GridTableProps<T> & {
    id?: string;
    title: ReactNode;
    actions?: ReactNode;
    collapsible?: boolean;
    defaultExpanded?: boolean;
    footer?: ReactNode;
}) {
    return (
        <CollapsibleSection
            id={id}
            stickyHeader={grid.stickyHeader ?? false}
            title={title}
            actions={actions}
            collapsible={collapsible}
            defaultExpanded={defaultExpanded}
            className=""
        >
            <Card variant="table">
                <GridTable {...grid} />
            </Card>
            {footer}
        </CollapsibleSection>
    );
}
