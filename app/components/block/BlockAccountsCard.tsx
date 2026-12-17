import { Address } from '@components/common/Address';
import { type BlockData, isBlockTransaction } from '@entities/block-data';
import type { Address as KitAddress } from '@solana/kit';
import { useClusterPath } from '@utils/url';
import Link from 'next/link';
import React from 'react';

import {
    CountWithPercent,
    GridHeaderRow,
    LoadMoreButton,
    percentOf,
    type ResponsiveCell,
    ResponsiveGridRow,
} from '@/app/components/block/shared';
import { DataListCard } from '@/app/shared/ui/DataListCard';

type AccountStats = {
    reads: number;
    writes: number;
};

const PAGE_SIZE = 25;

const ACCOUNTS_GRID: React.CSSProperties = {
    gridTemplateColumns: 'minmax(0,3fr) repeat(2, minmax(5rem,1fr)) minmax(8.5rem,1fr)',
};

export function BlockAccountsCard({ block, blockSlot }: { block: BlockData; blockSlot: number }) {
    const [numDisplayed, setNumDisplayed] = React.useState(10);
    const totalTransactions = block.transactions.length;

    const accountStats = React.useMemo(() => {
        const statsMap = new Map<KitAddress, AccountStats>();
        block.transactions.forEach(tx => {
            if (!isBlockTransaction(tx)) return;
            const txSet = new Map<KitAddress, boolean>();
            tx.parsedTransaction.instructions.forEach(instruction => {
                instruction.accounts.forEach(account => {
                    txSet.set(account.address, account.writable);
                });
            });

            txSet.forEach((isWritable, address) => {
                const stats = statsMap.get(address) || { reads: 0, writes: 0 };
                if (isWritable) {
                    stats.writes++;
                } else {
                    stats.reads++;
                }
                statsMap.set(address, stats);
            });
        });

        const accountEntries: [KitAddress, AccountStats][] = [];
        statsMap.forEach((value, key) => {
            accountEntries.push([key, value]);
        });

        accountEntries.sort((a, b) => {
            const aCount = a[1].reads + a[1].writes;
            const bCount = b[1].reads + b[1].writes;
            if (aCount < bCount) return 1;
            if (aCount > bCount) return -1;
            return 0;
        });

        return accountEntries;
    }, [block]);

    const visible = accountStats.slice(0, numDisplayed);
    const hasMore = accountStats.length > numDisplayed;

    // Header "Total" carries its % in the cells, not the header, but gets an info icon explaining it.
    const totalHelp = `Share of the block's ${totalTransactions.toLocaleString('en-US')} processed transactions that used this account.`;
    const headers: { label: string; help?: string }[] = [
        { label: 'Account' },
        { label: 'Read-Write' },
        { label: 'Read-Only' },
        { help: totalHelp, label: 'Total' },
    ];

    return (
        <DataListCard title="Block Account Usage" breakpoint="md" stickyHeader>
            <div role="table" aria-label="Block accounts" className="text-sm text-white">
                <GridHeaderRow headers={headers} style={ACCOUNTS_GRID} rightAlignFrom={1} />

                {visible.map(([address, stats]) => (
                    <AccountsGridRow
                        address={address}
                        blockSlot={blockSlot}
                        key={address}
                        reads={stats.reads}
                        totalTransactions={totalTransactions}
                        writes={stats.writes}
                    />
                ))}
            </div>
            {hasMore && <LoadMoreButton onClick={() => setNumDisplayed(displayed => displayed + PAGE_SIZE)} />}
        </DataListCard>
    );
}

function AccountsGridRow({
    address,
    blockSlot,
    writes,
    reads,
    totalTransactions,
}: {
    address: KitAddress;
    blockSlot: number;
    writes: number;
    reads: number;
    totalTransactions: number;
}) {
    const accountPath = useClusterPath({
        additionalParams: new URLSearchParams(`accountFilter=${address}&filter=all`),
        pathname: `/block/${blockSlot}`,
    });
    const total = writes + reads;
    const totalPct = percentOf(total, totalTransactions);
    const accountLink = (
        <Link href={accountPath} className="block min-w-0">
            <Address address={address} wrapLabel />
        </Link>
    );
    const cells: ResponsiveCell[] = [
        { children: accountLink, desktopClassName: 'min-w-0', key: 'account', label: 'Account' },
        { children: `${writes}`, desktopClassName: 'text-right', key: 'writes', label: 'Read-Write' },
        { children: `${reads}`, desktopClassName: 'text-right', key: 'reads', label: 'Read-Only' },
        {
            children: <CountWithPercent count={total} percent={totalPct} />,
            desktopClassName: 'text-right tabular-nums',
            key: 'total',
            label: 'Total',
        },
    ];
    return <ResponsiveGridRow cells={cells} gridStyle={ACCOUNTS_GRID} />;
}
