'use client';

import ScaledUiAmountMultiplierTooltip from '@components/account/token-extensions/ScaledUiAmountMultiplierTooltip';
import { Address } from '@components/common/Address';
import { BalanceDelta } from '@components/common/BalanceDelta';
import { cn } from '@components/shared/utils';
import { formatUiAmount, toUiAmount, type TransactionTokenBalance } from '@entities/token-amount';
import { useTokenInfos } from '@entities/token-info';
import { useTransactionDetails } from '@providers/transactions';
import { invariant } from '@shared/lib/invariant';
import { type ParsedMessageAccount, PublicKey } from '@solana/web3.js';
import type { SignatureProps } from '@utils/index';

import { getAmountMultiplier, useScaledUiAmountMultiplier } from '@/app/providers/accounts/tokens';
import { useCluster } from '@/app/providers/cluster';
import { DataListCard, DataListRow } from '@/app/shared/ui/DataListCard';
import { TABLE_ROW_PADDING } from '@/app/shared/ui/spacing';

import { BALANCE_COLUMNS, BALANCE_INDEX, BALANCE_ROW, BalanceHeader } from './BalanceHeader';

type TokenBalanceRow = {
    account: PublicKey;
    owner?: string | undefined;
    mint: string;
    preAmount: bigint;
    postAmount: bigint;
    decimals: number;
    accountIndex: number;
};

export function TokenBalancesCard({ signature }: SignatureProps) {
    const details = useTransactionDetails(signature);

    if (!details) {
        return null;
    }

    const transactionWithMeta = details.data?.transactionWithMeta;
    const preTokenBalances = transactionWithMeta?.meta?.preTokenBalances;
    const postTokenBalances = transactionWithMeta?.meta?.postTokenBalances;
    const accountKeys = transactionWithMeta?.transaction.message.accountKeys;

    if (!preTokenBalances || !postTokenBalances || !accountKeys) {
        return null;
    }

    const rows = generateTokenBalanceRows(preTokenBalances, postTokenBalances, accountKeys);

    if (rows.length < 1) {
        return null;
    }

    return <TokenBalancesCardInner rows={rows} />;
}

export type TokenBalancesCardInnerProps = {
    rows: TokenBalanceRow[];
};

export function TokenBalancesCardInner({ rows }: TokenBalancesCardInnerProps) {
    const { cluster, genesisHash } = useCluster();
    const { tokenInfos } = useTokenInfos({
        cluster,
        genesisHash,
        includeOnChainFallback: true,
        mints: rows.map(row => row.mint),
    });

    return (
        <DataListCard
            id="tokens"
            title="Tokens"
            className="mb-6"
            stickyHeader
            header={<BalanceHeader label="Token account" />}
        >
            {rows.map((row, index) => (
                <TokenBalanceRow
                    index={index}
                    key={row.account.toBase58() + row.mint}
                    account={row.account}
                    owner={row.owner}
                    preAmount={row.preAmount}
                    postAmount={row.postAmount}
                    decimals={row.decimals}
                    mint={row.mint}
                    units={tokenInfos.get(row.mint)?.symbol || 'tokens'}
                />
            ))}
        </DataListCard>
    );
}

function TokenBalanceRow({
    account,
    owner,
    preAmount,
    postAmount,
    decimals,
    mint,
    units,
    index,
}: {
    account: PublicKey;
    owner?: string | undefined;
    preAmount: bigint;
    postAmount: bigint;
    decimals: number;
    mint: string;
    units: string;
    index: number;
}) {
    const scaledUiAmountMultiplier = useScaledUiAmountMultiplier(mint);
    const multiplier = getAmountMultiplier(scaledUiAmountMultiplier);
    const scaledBalance = toUiAmount({ amount: postAmount, decimals, multiplier });
    const scaledDelta = scaledBalance.minus(toUiAmount({ amount: preAmount, decimals, multiplier }));
    const mintPubkey = new PublicKey(mint);
    const ownerPubkey = owner ? new PublicKey(owner) : undefined;

    return (
        <DataListRow className={BALANCE_ROW}>
            <div
                role="row"
                className={cn(
                    'grid min-h-9 grid-cols-[auto_minmax(0,1fr)] items-start gap-2 text-sm leading-6 sm:grid-cols-[auto_minmax(0,1fr)_48%] lg:items-center',
                    TABLE_ROW_PADDING,
                    BALANCE_COLUMNS,
                )}
            >
                <div role="cell" className={BALANCE_INDEX}>
                    {index + 1}
                </div>
                <div role="cell" className="flex min-w-0 flex-1 flex-col gap-1">
                    {ownerPubkey && (
                        <div className="flex items-center gap-3">
                            <span className="w-14 shrink-0 text-dk-sm text-muted">Owner</span>
                            <Address pubkey={ownerPubkey} link />
                        </div>
                    )}
                    <div className="flex items-center gap-3">
                        <span className="w-14 shrink-0 text-dk-sm text-muted">Addr</span>
                        <Address pubkey={account} link />
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="w-14 shrink-0 text-dk-sm text-muted">Token</span>
                        <Address pubkey={mintPubkey} link fetchTokenLabelInfo />
                    </div>
                </div>
                <div className="col-span-full flex min-w-0 flex-wrap items-center gap-1 border-0 border-t border-solid border-outer-space-850 pt-2 text-right [overflow-wrap:anywhere] sm:col-auto sm:flex-col sm:flex-nowrap sm:items-end sm:border-t-0 sm:pt-0 lg:contents [&>*]:max-w-full lg:[&>*]:justify-self-end [&>[data-slot=badge]]:whitespace-normal">
                    <span role="cell">
                        <span className="sr-only lg:hidden">Change </span>
                        <BalanceDelta delta={scaledDelta} />
                    </span>
                    <span role="cell" className="ml-auto text-dk-sm sm:ml-0 sm:text-sm">
                        <span className="sr-only lg:hidden">Balance </span>
                        <span className="font-mono">{formatUiAmount(scaledBalance)}</span>{' '}
                        <span className="text-outer-space-300">{units}</span>
                        <ScaledUiAmountMultiplierTooltip
                            rawAmount={{ amount: postAmount, decimals }}
                            scaledUiAmountMultiplier={scaledUiAmountMultiplier}
                        />
                    </span>
                </div>
            </div>
        </DataListRow>
    );
}

export function generateTokenBalanceRows(
    preTokenBalances: TransactionTokenBalance[],
    postTokenBalances: TransactionTokenBalance[],
    accounts: ParsedMessageAccount[],
): TokenBalanceRow[] {
    const preBalanceMap = new Map<number, TransactionTokenBalance>();
    const postBalanceMap = new Map<number, TransactionTokenBalance>();

    preTokenBalances.forEach(balance => preBalanceMap.set(balance.accountIndex, balance));
    postTokenBalances.forEach(balance => postBalanceMap.set(balance.accountIndex, balance));

    // Check if any pre token balances do not have corresponding
    // post token balances. If not, insert a post balance of zero
    // so that the delta is displayed properly
    for (const [index, preBalance] of preBalanceMap) {
        if (!postBalanceMap.has(index)) {
            postBalanceMap.set(index, {
                accountIndex: index,
                mint: preBalance.mint,
                owner: undefined,
                tokenAmount: { amount: 0n, decimals: preBalance.tokenAmount.decimals },
            });
        }
    }

    const rows: TokenBalanceRow[] = [];

    for (const { tokenAmount, accountIndex, mint, owner } of postBalanceMap.values()) {
        const preBalance = preBalanceMap.get(accountIndex);
        const account = accounts.at(accountIndex)?.pubkey;
        invariant(account, `account index ${accountIndex} out of range`);

        const { amount: postAmount, decimals } = tokenAmount;

        // case where mint changes
        if (preBalance && preBalance.mint !== mint) {
            rows.push({
                account,
                accountIndex,
                decimals: preBalance.tokenAmount.decimals,
                mint: preBalance.mint,
                owner,
                postAmount: 0n,
                preAmount: preBalance.tokenAmount.amount,
            });

            rows.push({ account, accountIndex, decimals, mint, owner, postAmount, preAmount: 0n });
            continue;
        }

        rows.push({
            account,
            accountIndex,
            decimals,
            mint,
            owner,
            postAmount,
            preAmount: preBalance?.tokenAmount.amount ?? 0n,
        });
    }

    return rows.sort((a, b) => a.accountIndex - b.accountIndex);
}
