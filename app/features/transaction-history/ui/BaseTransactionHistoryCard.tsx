'use client';

import { RefreshButton } from '@components/shared/ui/refresh-button';
import type { RpcMemo } from '@entities/transaction-data';
import type { ReactNode } from 'react';

import { cn, cnPrefixed } from '@/app/components/shared/utils';
import { DATA_LIST_HEADER, DataListCard } from '@/app/shared/ui/DataListCard';
import { HistoryCardFooterContent } from '@/app/shared/ui/HistoryCard';

export const STATUS_BADGE = {
    failed: { label: 'Failed', variant: 'warning' },
    success: { label: 'Success', variant: 'success' },
} as const;

export type TransactionStatus = keyof typeof STATUS_BADGE;

export type TransactionHistoryRowView = {
    signature: string;
    slot: number;
    blockTime: number | null | undefined;
    status: TransactionStatus;
    memos: RpcMemo[];
};

export type BaseTransactionHistoryCardProps = {
    rows: TransactionHistoryRowView[];
    fetching: boolean;
    failed?: boolean;
    foundOldest: boolean;
    onRefresh: () => void;
    onLoadMore: () => void;
    headerActions?: ReactNode;
    headerSubRow?: ReactNode;
    renderRow: (row: TransactionHistoryRowView, hasTimeColumn: boolean) => ReactNode;
};

// The header and rows must reserve the same space when a memo adds the time column.
export function historyGridCols(hasTimeColumn: boolean): string {
    return hasTimeColumn
        ? 'lg:grid-cols-[minmax(0,1fr)_minmax(14rem,26%)_minmax(9rem,17%)_minmax(7rem,10%)]'
        : 'lg:grid-cols-[minmax(0,1fr)_minmax(9rem,17%)_minmax(7rem,10%)]';
}

export function BaseTransactionHistoryCard({
    rows,
    fetching,
    failed,
    foundOldest,
    onRefresh,
    onLoadMore,
    headerActions,
    headerSubRow,
    renderRow,
}: BaseTransactionHistoryCardProps) {
    const hasMemos = rows.some(row => row.memos.length > 0);
    const hasTimeColumn = hasMemos || rows.some(row => row.blockTime);
    const isEmpty = rows.length === 0;

    const header = !isEmpty ? (
        <div
            className={cnPrefixed(
                DATA_LIST_HEADER,
                historyGridCols(hasTimeColumn),
                'sticky top-[var(--sticky-header-height,0px)] z-[1] hidden items-baseline gap-4 text-outer-space-200 lg:grid',
            )}
        >
            <div>Transaction Signature</div>
            {hasTimeColumn && <div>{hasMemos ? 'Time / Memo' : 'Time'}</div>}
            <div>Block</div>
            <div className="text-right">Size (bytes)</div>
        </div>
    ) : undefined;

    const isEmptyHistory = isEmpty && foundOldest;

    const footer = (
        <div
            className={cn(
                // Mobile: no outer card frame, so no top divider and no horizontal padding.
                // Desktop: the footer sits inside the card, so add the top divider + padding.
                'border-0 border-solid border-dark-border px-0 py-3 lg:px-3',
                !isEmpty && 'lg:border-t',
                isEmpty && 'py-12',
            )}
        >
            {isEmptyHistory ? (
                <div className="text-center text-outer-space-300">No transactions found</div>
            ) : (
                <HistoryCardFooterContent fetching={fetching} foundOldest={foundOldest} loadMore={onLoadMore} />
            )}
        </div>
    );

    return (
        <DataListCard
            title="Transaction History"
            collapsible={false}
            actions={
                <>
                    {headerActions}
                    <RefreshButton
                        analyticsSection="transaction_history_header"
                        onClick={onRefresh}
                        fetching={fetching}
                        failed={failed}
                    />
                </>
            }
            belowTitle={headerSubRow ? <div className="flex flex-wrap gap-2">{headerSubRow}</div> : undefined}
            stickyHeader
            header={header}
            footer={footer}
        >
            {rows.map(row => renderRow(row, hasTimeColumn))}
        </DataListCard>
    );
}
