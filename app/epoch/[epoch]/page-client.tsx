'use client';

import { Copyable } from '@components/common/Copyable';
import { Epoch } from '@components/common/Epoch';
import { ErrorCard } from '@components/common/ErrorCard';
import { LoadingCard } from '@components/common/LoadingCard';
import { Slot } from '@components/common/Slot';
import { FetchStatus } from '@providers/cache';
import { useCluster, useClusterInfo } from '@providers/cluster';
import { useEpoch, useFetchEpoch } from '@providers/epoch';
import { ClusterStatus } from '@utils/cluster';
import React from 'react';

import { Timestamp } from '@/app/components/shared/ui/timestamp';
import { type KeyValueRowInput, KeyValueRows } from '@/app/shared/ui/key-value';
import { OverviewCard } from '@/app/shared/ui/OverviewCard';
import { PageHeader, PageLayout, PageSections, RecordId } from '@/app/shared/ui/page-layout';
import { getFirstSlotInEpoch, getLastSlotInEpoch } from '@/app/utils/epoch-schedule';

type Props = {
    params: {
        epoch: string;
    };
};

export default function EpochDetailsPageClient({ params: { epoch } }: Props) {
    const content = isNaN(Number(epoch)) ? (
        <ErrorCard text={`Epoch ${epoch} is not valid`} />
    ) : (
        <EpochOverviewCard epoch={Number(epoch)} />
    );

    return (
        <PageLayout>
            <PageHeader
                eyebrow="Details"
                title={
                    <>
                        Epoch{' '}
                        {Number.isSafeInteger(Number(epoch)) && (
                            <Copyable text={epoch} noun="epoch">
                                <RecordId value={Number(epoch)} />
                            </Copyable>
                        )}
                    </>
                }
            />
            <PageSections>{content}</PageSections>
        </PageLayout>
    );
}

type OverviewProps = { epoch: number };

function EpochOverviewCard({ epoch }: OverviewProps) {
    const { status } = useCluster();
    const clusterInfo = useClusterInfo();

    const epochState = useEpoch(epoch);
    const fetchEpoch = useFetchEpoch();

    React.useEffect(() => {
        if (!clusterInfo) return;
        const { epochInfo, epochSchedule } = clusterInfo;
        const currentEpoch = epochInfo.epoch;
        if (epoch <= currentEpoch && !epochState && status === ClusterStatus.Connected)
            fetchEpoch(epoch, currentEpoch, epochSchedule);
    }, [epoch, epochState, clusterInfo, status, fetchEpoch]);

    // Ahead of the `clusterInfo` check, which is also unresolved on a failed connection: the epoch entry
    // only reports a failure once something has actually failed, so it is the more specific answer.
    if (epochState?.status === FetchStatus.FetchFailed) {
        return <ErrorCard text={`Failed to fetch details for epoch ${epoch}`} />;
    }

    if (!clusterInfo) {
        return <LoadingCard message="Connecting to cluster" />;
    }

    const { epochInfo, epochSchedule } = clusterInfo;
    const currentEpoch = epochInfo.epoch;
    if (epoch > currentEpoch) {
        return <ErrorCard text={`Epoch ${epoch} hasn't started yet`} />;
    } else if (!epochState?.data) {
        return <LoadingCard message="Loading epoch" />;
    }

    const { data } = epochState;
    const firstSlot = getFirstSlotInEpoch(epochSchedule, BigInt(epoch));
    const lastSlot = getLastSlotInEpoch(epochSchedule, BigInt(epoch));
    const inProgress = <span className="font-normal text-dk-warning-on-dark">Epoch in progress</span>;

    const rows: KeyValueRowInput[] = [
        epoch > 0 && { label: 'Previous Epoch', value: <Epoch epoch={epoch - 1} link /> },
        { label: 'Next Epoch', value: currentEpoch > epoch ? <Epoch epoch={epoch + 1} link /> : inProgress },
        { className: 'border-t', label: 'First Slot', value: <Slot slot={firstSlot} /> },
        { label: 'Last Slot', value: <Slot slot={lastSlot} /> },
        data.firstTimestamp && {
            className: 'border-t',
            label: 'First Block Timestamp',
            value: <Timestamp unixTimestamp={data.firstTimestamp} />,
        },
        { label: 'First Block', value: <Slot slot={data.firstBlock} link /> },
        { label: 'Last Block', value: data.lastBlock !== undefined ? <Slot slot={data.lastBlock} link /> : inProgress },
        data.lastTimestamp && {
            label: 'Last Block Timestamp',
            value: <Timestamp unixTimestamp={data.lastTimestamp} />,
        },
    ];

    return (
        <OverviewCard title="Overview">
            <KeyValueRows rows={rows} />
        </OverviewCard>
    );
}
