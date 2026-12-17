import { Address } from '@components/common/Address';
import { SolBalance } from '@components/common/SolBalance';
import type { BlockData } from '@entities/block-data';
import type { Reward } from '@solana/kit';
import React from 'react';

import { GridHeaderRow, LoadMoreButton, type ResponsiveCell, ResponsiveGridRow } from '@/app/components/block/shared';
import { DataListCard } from '@/app/shared/ui/DataListCard';

const PAGE_SIZE = 10;

const HEADERS = [
    { label: 'Address' },
    { label: 'Type' },
    { label: 'Amount' },
    { label: 'Post Balance' },
    { label: '% Change' },
];

const GRID_TEMPLATE: React.CSSProperties = {
    gridTemplateColumns: 'minmax(0,3fr) 4rem minmax(6.5rem,1fr) minmax(8.5rem,1fr) minmax(7.5rem,1fr)',
};

// Share of the pre-reward balance that this reward moved.
function percentChange(reward: Reward): string | undefined {
    if (!reward.postBalance) {
        return undefined;
    }
    const preBalance = reward.postBalance - reward.lamports;
    if (preBalance === 0n) return undefined;

    const precision = 1_000_000_000n;
    const absoluteLamports = reward.lamports < 0n ? -reward.lamports : reward.lamports;
    const absolutePreBalance = preBalance < 0n ? -preBalance : preBalance;
    const scaledPercent = (absoluteLamports * 100n * precision) / absolutePreBalance;
    const whole = scaledPercent / precision;
    const fraction = (scaledPercent % precision).toString().padStart(9, '0');
    return `${whole}.${fraction}%`;
}

export function BlockRewardsCard({ block }: { block: BlockData }) {
    const [displayed, setDisplayed] = React.useState(PAGE_SIZE);

    if (!block.rewards || block.rewards.length < 1) {
        return null;
    }

    const rewards = block.rewards;
    const visible = rewards.slice(0, displayed);

    return (
        <DataListCard title="Block Rewards" breakpoint="md" stickyHeader>
            <div role="table" aria-label="Block rewards" className="text-sm text-white">
                <GridHeaderRow headers={HEADERS} style={GRID_TEMPLATE} rightAlignFrom={2} />

                {visible.map(reward => {
                    const pct = percentChange(reward);
                    const cells: ResponsiveCell[] = [
                        {
                            children: <Address address={reward.pubkey} link />,
                            desktopClassName: 'min-w-0',
                            key: 'address',
                            label: 'Address',
                        },
                        { children: reward.rewardType, key: 'type', label: 'Type' },
                        {
                            children: <SolBalance lamports={reward.lamports} />,
                            desktopClassName: 'text-right',
                            key: 'amount',
                            label: 'Amount',
                        },
                        {
                            children: reward.postBalance ? <SolBalance lamports={reward.postBalance} /> : '-',
                            desktopClassName: 'text-right',
                            key: 'postBalance',
                            label: 'Post Balance',
                        },
                        {
                            children: pct ?? '-',
                            desktopClassName: 'break-all text-right',
                            key: 'pctChange',
                            label: '% Change',
                            mobile: <span className="break-all">{pct ?? '-'}</span>,
                        },
                    ];
                    return (
                        <ResponsiveGridRow
                            key={reward.pubkey + reward.rewardType}
                            cells={cells}
                            gridStyle={GRID_TEMPLATE}
                        />
                    );
                })}
            </div>
            {rewards.length > displayed && <LoadMoreButton onClick={() => setDisplayed(d => d + PAGE_SIZE)} />}
        </DataListCard>
    );
}
