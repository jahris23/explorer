import { Copyable } from '@components/common/Copyable';
import { Slot } from '@components/common/Slot';
import { CollapsibleSection } from '@components/shared/ui/collapsible-section';
import { type Cluster, clusterName } from '@utils/cluster';

import { ExternalLink } from '@/app/components/shared/ui/external-link';
import { KeyValue, TextValue } from '@/app/shared/ui/key-value';

import type { AlpenglowUpgrade } from '../lib/genesis-cert';

// Align with the stats above, which share the page width and a 1.5rem gap on desktop.
const STATS_ROW = { className: '!px-0', labelWidth: 'w-2/5 md:w-[calc((100%-1.5rem)/5)]' };

const ALPENGLOW_UPGRADE_URL = 'https://solana.com/upgrades/alpenglow';

export function BaseAlpenglowCard({ cluster, upgrade }: { cluster: Cluster; upgrade: AlpenglowUpgrade }) {
    return (
        <CollapsibleSection
            title={`Alpenglow on ${clusterName(cluster)}`}
            actions={
                <ExternalLink className="text-sm leading-6" href={ALPENGLOW_UPGRADE_URL}>
                    About the upgrade
                </ExternalLink>
            }
            actionsLayout="wrap"
            collapsible={false}
            fill
        >
            <KeyValue {...STATS_ROW} label="Consensus">
                {upgrade.kind === 'migrated' ? (
                    <TextValue mono={false}>Alpenglow</TextValue>
                ) : (
                    <span className="text-outer-space-300">TowerBFT — Alpenglow not activated</span>
                )}
            </KeyValue>
            {upgrade.kind === 'migrated' && (
                <>
                    <KeyValue {...STATS_ROW} label="Genesis slot">
                        <Slot slot={upgrade.cert.slot} link />
                    </KeyValue>
                    <KeyValue {...STATS_ROW} label="Certified block">
                        <Copyable text={upgrade.cert.blockId}>
                            <TextValue>{upgrade.cert.blockId}</TextValue>
                        </Copyable>
                    </KeyValue>
                </>
            )}
        </CollapsibleSection>
    );
}
