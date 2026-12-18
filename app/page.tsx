'use client';

import { Epoch } from '@components/common/Epoch';
import { Slot } from '@components/common/Slot';
import { LiveTransactionStatsCard, STATS_ROW } from '@components/LiveTransactionStatsCard';
import { CollapsibleSection } from '@components/shared/ui/collapsible-section';
import { StatsNotReady } from '@components/StatsNotReady';
import { AlpenglowCard } from '@features/alpenglow';
import { UpcomingFeatures } from '@features/feature-gate';
import { useCluster } from '@providers/cluster';
import { StatsProvider } from '@providers/stats';
import {
    ClusterStatsStatus,
    useDashboardInfo,
    usePerformanceInfo,
    useStatsProvider,
} from '@providers/stats/solanaClusterStats';
import { slotsToHumanString } from '@utils/index';
import { percentage } from '@utils/math';
import React from 'react';

import { Timestamp } from '@/app/components/shared/ui/timestamp';
import { CapacityMarks } from '@/app/shared/ui/CapacityMarks';
import { KeyValue, TextValue } from '@/app/shared/ui/key-value';
import { PageContainer } from '@/app/shared/ui/page-container/PageContainer';

import { DeveloperResources } from './components/DeveloperResources';
import { StakingSection } from './components/StakingSection';

export default function Page() {
    return (
        <StatsProvider>
            <PageContainer className="flex flex-col gap-section pb-14 pt-section">
                <h1 className="sr-only">Solana Explorer dashboard</h1>
                <StakingSection />

                <div className="grid gap-x-6 gap-y-section md:grid-cols-2">
                    <StatsCardBody />
                    <LiveTransactionStatsCard />
                </div>

                <AlpenglowCard />

                <DeveloperResources />

                <UpcomingFeatures />
            </PageContainer>
        </StatsProvider>
    );
}

function StatsCardBody() {
    const { setActive } = useStatsProvider();
    const { cluster } = useCluster();

    React.useEffect(() => {
        setActive(true);
        return () => setActive(false);
    }, [setActive, cluster]);

    return (
        <CollapsibleSection
            title="Live Cluster Stats"
            collapsible={false}
            fill
            className="min-h-[25rem] sm:min-h-[20.5rem]"
        >
            <ClusterStatsRows />
        </CollapsibleSection>
    );
}

function ClusterStatsRows() {
    const dashboardInfo = useDashboardInfo();
    const performanceInfo = usePerformanceInfo();

    if (performanceInfo.status !== ClusterStatsStatus.Ready || dashboardInfo.status !== ClusterStatsStatus.Ready) {
        const error =
            performanceInfo.status === ClusterStatsStatus.Error || dashboardInfo.status === ClusterStatsStatus.Error;
        return <StatsNotReady error={error} />;
    }

    const { msPerSlot_1h, msPerSlot_1min, epochInfo, blockTime } = dashboardInfo;
    const { slotIndex, slotsInEpoch } = epochInfo;
    const epochProgress = `${percentage(slotIndex, slotsInEpoch, 2).toFixed(1)}%`;
    const epochTimeRemaining = slotsToHumanString(Number(slotsInEpoch - slotIndex), msPerSlot_1h);
    const { blockHeight, absoluteSlot } = epochInfo;

    return (
        <>
            <KeyValue label="Slot" {...STATS_ROW}>
                <Slot slot={absoluteSlot} link />
            </KeyValue>
            {blockHeight !== undefined && (
                <KeyValue label="Block height" {...STATS_ROW}>
                    <Slot slot={blockHeight} />
                </KeyValue>
            )}
            <KeyValue label="Cluster time" {...STATS_ROW}>
                {blockTime ? (
                    <Timestamp unixTimestamp={Math.floor(blockTime / 1000)} />
                ) : (
                    <span className="text-muted">—</span>
                )}
            </KeyValue>
            {msPerSlot_1min !== undefined && (
                <KeyValue label="Slot time (1 min avg.)" {...STATS_ROW}>
                    <TextValue mono={false}>{msPerSlot_1min}&nbsp;ms</TextValue>
                </KeyValue>
            )}
            <KeyValue label="Slot time (1 hr avg.)" {...STATS_ROW}>
                <TextValue mono={false}>{msPerSlot_1h}&nbsp;ms</TextValue>
            </KeyValue>
            <KeyValue label="Epoch" {...STATS_ROW}>
                <Epoch epoch={epochInfo.epoch} link />
            </KeyValue>
            <KeyValue label="Epoch progress" {...STATS_ROW}>
                <TextValue mono={false}>{epochProgress}</TextValue>
                <CapacityMarks value={slotIndex} total={slotsInEpoch} />
            </KeyValue>
            <KeyValue label="Epoch time remaining" {...STATS_ROW}>
                <TextValue mono={false}>~{epochTimeRemaining}</TextValue>
            </KeyValue>
        </>
    );
}
