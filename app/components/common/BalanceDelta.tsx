import { SolBalance } from '@components/common/SolBalance';
import { toBigNumber } from '@entities/account';
import { formatUiAmount } from '@entities/token-amount';
import type { BigNumber } from 'bignumber.js';
import type BN from 'bn.js';

import { Badge } from '@/app/components/shared/ui/badge';

type DeltaValue = BigNumber | BN;

export function BalanceDelta({
    delta,
    isSol = false,
    alignDecimals = false,
}: {
    delta: DeltaValue;
    isSol?: boolean;
    alignDecimals?: boolean;
}) {
    const value = toBigNumber(delta);
    if (value.isZero()) {
        return (
            <span className="font-mono text-muted">
                {isSol && alignDecimals ? <SolBalance lamports={0} alignDecimals /> : '0'}
            </span>
        );
    }

    const gain = value.gt(0);
    const amount = value.abs();
    return (
        <Badge ui="dashkit" tone="plain" variant={gain ? 'success' : 'default'} className="font-mono xs:text-sm">
            {gain ? '+' : '-'}
            {isSol ? (
                <SolBalance lamports={BigInt(amount.toFixed())} alignDecimals={alignDecimals} />
            ) : (
                formatUiAmount(amount)
            )}
        </Badge>
    );
}
