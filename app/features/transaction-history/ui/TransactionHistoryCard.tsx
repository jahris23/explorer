'use client';

import {
    HistoryFilterChips,
    HistoryFilterTrigger,
    useClearHistoryFilters,
    useHistoryFilters,
} from '@components/account/history/HistoryFilterBar';
import { getTransactionRows } from '@components/account/HistoryCardComponents';
import { ErrorCard } from '@components/common/ErrorCard';
import { LoadingCard } from '@components/common/LoadingCard';
import { Signature } from '@components/common/Signature';
import { Slot } from '@components/common/Slot';
import { Badge } from '@components/shared/ui/badge';
import { cn } from '@components/shared/utils';
import { memoLabel, parseRpcMemo } from '@entities/transaction-data';
import { FetchStatus } from '@providers/cache';
import { getOwn } from '@shared/lib/object';
import { address as toAddress } from '@solana/kit';
import { displayTimestampUtc } from '@utils/date';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight } from 'react-feather';

import { useBreakpoint } from '@/app/shared/lib/use-breakpoint';
import { useVisibility } from '@/app/shared/lib/visibility';
import { DataListRow } from '@/app/shared/ui/DataListCard';
import { TABLE_ROW_PADDING } from '@/app/shared/ui/spacing';

import { isGtfaDisabled } from '../lib/gtfa-disabled-addresses';
import { previewMemos } from '../lib/preview-memos';
import { useAccountHistory, useHistoryFiltersSupported, useResetAccountHistory } from '../model/use-account-history';
import { useFetchAccountHistory } from '../model/use-fetch-account-history';
import { useResolvedRowTransaction } from '../model/use-resolved-row-transaction';
import {
    BaseTransactionHistoryCard,
    historyGridCols,
    STATUS_BADGE,
    type TransactionHistoryRowView,
} from './BaseTransactionHistoryCard';
import { CompactKeyValue } from './CompactKeyValue';
import { ProgramsBlock } from './InstructionList';
import { HiddenMemoCount, MemoPreview } from './MemoPreview';
import { RawDataSizeField } from './RawDataSizeField';
import { TimeWithMemos } from './TimeWithMemos';

const TransactionDetailsDrawer = dynamic(() =>
    import('./TransactionDetailsDrawer').then(m => m.TransactionDetailsDrawer),
);

export function TransactionHistoryCard({ address }: { address: string }) {
    const historyAddress = useMemo(() => toAddress(address), [address]);
    // One breakpoint subscription for the whole card — each row reads `isLg` as a prop rather than
    // registering its own matchMedia listeners (several media queries per row otherwise).
    const { isLg } = useBreakpoint();
    const filters = useHistoryFilters();
    const hasActiveFilters = Object.values(filters).some(value => value !== undefined);
    const filtersKey = JSON.stringify(filters);
    const history = useAccountHistory(address);
    const fetchAccountHistory = useFetchAccountHistory(5, filters);
    const resetHistory = useResetAccountHistory();
    const filtersSupported = useHistoryFiltersSupported() && !isGtfaDisabled(address);
    const clearFilters = useClearHistoryFilters();

    // Signatures only. Each row fetches its own transaction once it is visible, one at a time, so the page
    // never sends a burst of calls that the RPC rate limits.
    const refresh = useCallback(() => fetchAccountHistory(historyAddress, true), [fetchAccountHistory, historyAddress]);
    const loadMore = useCallback(() => fetchAccountHistory(historyAddress), [fetchAccountHistory, historyAddress]);

    const rows: TransactionHistoryRowView[] = history?.data?.fetched
        ? getTransactionRows(history.data.fetched).map(row => ({
              blockTime: row.blockTime,
              memos: parseRpcMemo(row.signatureInfo.memo),
              signature: row.signature,
              slot: row.slot,
              status: row.err ? 'failed' : 'success',
          }))
        : [];

    useEffect(() => {
        if (!history) {
            refresh();
        }
    }, [address]); // eslint-disable-line react-hooks/exhaustive-deps

    const previousFiltersKey = useRef(filtersKey);
    useEffect(() => {
        if (previousFiltersKey.current !== filtersKey) {
            previousFiltersKey.current = filtersKey;
            resetHistory(address);
            refresh();
        }
    }, [filtersKey, address, resetHistory, refresh]);

    useEffect(() => {
        if (!filtersSupported && hasActiveFilters) {
            clearFilters();
        }
    }, [filtersSupported, hasActiveFilters, clearFilters]);

    if (!history?.data) {
        return !history || history.status === FetchStatus.Fetching ? (
            <LoadingCard message="Loading history" />
        ) : (
            <ErrorCard retry={refresh} text="Failed to fetch transaction history" />
        );
    }

    return (
        <BaseTransactionHistoryCard
            rows={rows}
            fetching={history.status === FetchStatus.Fetching}
            failed={history.status === FetchStatus.FetchFailed}
            foundOldest={history.data.foundOldest}
            onRefresh={refresh}
            onLoadMore={loadMore}
            headerActions={<HistoryFilterTrigger address={address} {...filters} />}
            headerSubRow={hasActiveFilters ? <HistoryFilterChips {...filters} /> : undefined}
            renderRow={(row, hasTimeColumn) => (
                <TransactionRow key={row.signature} row={row} hasTimeColumn={hasTimeColumn} isLg={isLg} />
            )}
        />
    );
}

function TransactionRow({
    row,
    hasTimeColumn,
    isLg,
}: {
    row: TransactionHistoryRowView;
    hasTimeColumn: boolean;
    isLg: boolean;
}) {
    const { signature, slot, blockTime, status, memos } = row;
    const memoPreview = previewMemos(memos);
    const { isVisible, ref } = useVisibility<HTMLDivElement>(true);
    const rowTransaction = useResolvedRowTransaction(signature, isVisible);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    // Mount the mobile drawer only once the row is first tapped, so the page does not mount a closed
    // drawer for every row up front.
    const [drawerMounted, setDrawerMounted] = useState(false);
    const badge = getOwn(STATUS_BADGE, status);

    // If the viewport crosses to desktop while the drawer is open, close it gracefully
    useEffect(() => {
        if (isLg) setDrawerOpen(false);
    }, [isLg]);

    const openDrawer = () => {
        setDrawerMounted(true);
        setDrawerOpen(true);
    };

    const programsBlock = <ProgramsBlock state={rowTransaction} />;

    const signatureLink = <Signature signature={signature} link className="whitespace-nowrap" />;
    const statusBadge = (
        <Badge ui="dashkit" tone="dot" variant={badge.variant} className="shrink-0 lg:min-w-[4rem]">
            {badge.label}
        </Badge>
    );

    const handleRowClick = (e: React.MouseEvent) => {
        // Skip the drawer when the user actually clicked a real link/button in the row.
        if (e.target instanceof Element && e.target.closest('a, button')) return;
        if (!isLg) openDrawer();
    };

    return (
        <>
            <DataListRow
                role="row"
                ref={ref}
                onClick={!isLg ? handleRowClick : undefined}
                className="cursor-pointer lg:cursor-auto lg:[&_:focus-visible]:scroll-mt-[calc(var(--sticky-header-height,0px)+3rem)]"
            >
                <div role="cell" className={cn('flex flex-col text-sm lg:hidden', TABLE_ROW_PADDING)}>
                    <MobileField label="Signature">
                        <div className="flex w-full min-w-0 flex-wrap items-center gap-0.5 xs:gap-x-2">
                            <span className="-ml-5 min-w-0 text-dk-sm xs:text-sm">{signatureLink}</span>
                            {statusBadge}
                            <button
                                type="button"
                                ref={triggerRef}
                                aria-label="Open transaction details"
                                aria-haspopup="dialog"
                                className="icon-action -mr-2 ml-auto xs:mr-0"
                                onClick={openDrawer}
                            >
                                <ChevronRight size={14} aria-hidden />
                            </button>
                        </div>
                    </MobileField>
                    {blockTime ? (
                        <MobileField label="Time">
                            <span className="text-balance font-[450]">
                                {displayTimestampUtc(blockTime * 1000, true)}
                            </span>
                        </MobileField>
                    ) : null}
                    {memoPreview.visible.map((memo, index) => {
                        const label = memoLabel(index, memos.length);
                        return (
                            <MobileField key={label} label={label}>
                                <MemoPreview memo={memo} />
                            </MobileField>
                        );
                    })}
                    {memoPreview.hiddenCount > 0 && (
                        <MobileField label="">
                            <HiddenMemoCount count={memoPreview.hiddenCount} />
                        </MobileField>
                    )}
                    <MobileField label="Block">
                        {/* Plain text on mobile — the drawer carries the block link. */}
                        <Slot slot={slot} />
                    </MobileField>
                    <MobileField label="Programs">{programsBlock}</MobileField>
                </div>

                <div
                    className={cn(
                        'hidden items-start gap-4 lg:grid',
                        TABLE_ROW_PADDING,
                        historyGridCols(hasTimeColumn),
                    )}
                >
                    <div role="cell" className="min-w-0">
                        <div className="flex min-w-0 items-center gap-2">
                            <span className="min-w-0 text-sm">{signatureLink}</span>
                            {statusBadge}
                        </div>
                        <div className="ml-5 mt-0.5">{programsBlock}</div>
                    </div>

                    {hasTimeColumn && (
                        <div role="cell" className="min-w-0 pt-0.5">
                            <TimeWithMemos blockTime={blockTime} memos={memos} />
                        </div>
                    )}

                    <div role="cell" className="text-sm leading-6">
                        <Slot slot={slot} link />
                    </div>

                    {isLg && (
                        <div role="cell" className="flex justify-end">
                            <RawDataSizeField state={rowTransaction} filename={signature} />
                        </div>
                    )}
                </div>
            </DataListRow>

            {drawerMounted && (
                <TransactionDetailsDrawer
                    triggerRef={triggerRef}
                    open={drawerOpen}
                    onOpenChange={setDrawerOpen}
                    signature={signature}
                    slot={slot}
                    blockTime={blockTime}
                    memos={memos}
                    statusLabel={badge.label}
                    statusVariant={badge.variant}
                    rowTransaction={rowTransaction}
                />
            )}
        </>
    );
}

function MobileField({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <CompactKeyValue divider={false} label={label}>
            {children}
        </CompactKeyValue>
    );
}
