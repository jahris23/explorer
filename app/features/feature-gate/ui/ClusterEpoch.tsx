import Link from 'next/link';

import { type Cluster, clusterName, clusterSlug } from '@/app/utils/cluster';

/**
 * An activation epoch on a cluster, as the feature-gate lists write it: the cluster muted, its epoch a link.
 * `Custom` has no enumerable epoch page, and both callers drop it before here, so the prop excludes it.
 */
export function ClusterEpoch({
    cluster,
    epoch,
    showCluster = true,
}: {
    cluster: Exclude<Cluster, Cluster.Custom>;
    epoch: number | bigint;
    showCluster?: boolean;
}) {
    return (
        <span className="whitespace-nowrap text-outer-space-300">
            {showCluster && <>{clusterName(cluster)}: </>}
            <Link
                href={`/epoch/${epoch}?cluster=${clusterSlug(cluster)}`}
                aria-label={showCluster ? undefined : `${clusterName(cluster)} epoch ${epoch}`}
                className="inline-flex min-h-6 min-w-6 items-center font-mono text-dk-info underline underline-offset-2 hover:bg-white/10"
            >
                {epoch.toString()}
            </Link>
        </span>
    );
}
