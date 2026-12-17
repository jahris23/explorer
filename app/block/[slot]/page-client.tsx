'use client';

import { LoadingCard } from '@components/common/LoadingCard';
import { useBlock, useFetchBlock } from '@providers/block';
import { useCluster, useEpochSchedule } from '@providers/cluster';
import { ClusterStatus } from '@utils/cluster';
import { getEpochForSlot } from '@utils/epoch-schedule';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import React from 'react';

const BlockHistoryCard = dynamic(() => import('@components/block/BlockHistoryCard').then(m => m.BlockHistoryCard), {
    loading: () => <LoadingCard message="Loading transactions" />,
});

type Props = Readonly<{ params: { slot: string } }>;

export default function BlockTransactionsTabClient({ params: { slot } }: Props) {
    const slotNumber = Number(slot);
    if (isNaN(slotNumber) || slotNumber >= Number.MAX_SAFE_INTEGER || slotNumber % 1 !== 0) {
        notFound();
    }
    const confirmedBlock = useBlock(slotNumber);
    const fetchBlock = useFetchBlock();
    const { status } = useCluster();
    const epochSchedule = useEpochSchedule();

    // Calculate epoch from slot
    const epoch = React.useMemo(() => {
        if (epochSchedule) {
            return getEpochForSlot(epochSchedule, BigInt(slotNumber));
        }
        return undefined;
    }, [epochSchedule, slotNumber]);

    // Fetch block on load
    React.useEffect(() => {
        if (!confirmedBlock && status === ClusterStatus.Connected) {
            fetchBlock(slotNumber);
        }
    }, [slotNumber, status]); // eslint-disable-line react-hooks/exhaustive-deps
    if (confirmedBlock?.data?.block) {
        return <BlockHistoryCard block={confirmedBlock.data.block} epoch={epoch} />;
    }
    return null;
}
