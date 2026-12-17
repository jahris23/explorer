'use client';

import { Address } from '@components/common/Address';
import { BalanceDelta } from '@components/common/BalanceDelta';
import { ErrorCard } from '@components/common/ErrorCard';
import { SolBalance } from '@components/common/SolBalance';
import { Button } from '@components/shared/ui/button';
import { cn } from '@components/shared/utils';
import { useAccountSizes } from '@entities/account';
import { useTransactionDetails } from '@providers/transactions';
import { invariant } from '@shared/lib/invariant';
import type { ParsedMessage, ParsedMessageAccount } from '@solana/web3.js';
import type { SignatureProps } from '@utils/index';
import { BigNumber } from 'bignumber.js';
import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'react-feather';

import { useBreakpoint } from '@/app/shared/lib/use-breakpoint';
import { DataListCard, DataListRow } from '@/app/shared/ui/DataListCard';
import { ROW_PADDING, TABLE_ROW_PADDING } from '@/app/shared/ui/spacing';

import { AccountBadges } from './AccountBadges';
import { AccountDetailDrawer } from './AccountDetailDrawer';
import { AccountExpandedContent } from './AccountExpandedContent';
import { BALANCE_COLUMNS, BALANCE_INDEX, BALANCE_ROW, BalanceHeader } from './BalanceHeader';

type TransactionAccountRowProps = {
    account: ParsedMessageAccount;
    address: string;
    index: number;
    isDesktop: boolean;
    message: ParsedMessage;
    post: number;
    pre: number;
};

// Mounted expanded content re-renders on every accounts provider update, so a row mounts it on first
// open.
type DetailsState = 'closed' | 'open' | 'unmounted';

const TransactionAccountRow = React.memo(function TransactionAccountRow({
    account,
    address,
    index,
    isDesktop,
    message,
    post,
    pre,
}: TransactionAccountRowProps) {
    const [expandedState, setExpandedState] = useState<DetailsState>('unmounted');
    const expanded = expandedState === 'open';
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    // Mount the mobile drawer only once the row is first tapped — otherwise every account row mounts a
    // closed drawer up front.
    const [drawerMounted, setDrawerMounted] = useState(false);

    // If the viewport crosses to desktop while the drawer is open, close it gracefully (Radix runs its
    // exit animation + scroll-lock/focus teardown) instead of the render gate unmounting it abruptly.
    useEffect(() => {
        if (isDesktop) setDrawerOpen(false);
    }, [isDesktop]);

    const pubkey = account.pubkey;
    const delta = new BigNumber(post).minus(new BigNumber(pre));

    const toggleExpanded = () => setExpandedState(state => (state === 'open' ? 'closed' : 'open'));

    const handleRowClick = () => {
        if (isDesktop) {
            toggleExpanded();
        } else {
            setDrawerMounted(true);
            setDrawerOpen(true);
        }
    };

    return (
        <>
            <DataListRow className={cn(BALANCE_ROW, expanded && 'shadow-[inset_2px_0_var(--accent)]')}>
                <div
                    role="row"
                    className={cn(
                        'relative flex min-h-9 cursor-pointer flex-wrap items-start gap-2 text-sm leading-6 lg:grid',
                        TABLE_ROW_PADDING,
                        BALANCE_COLUMNS,
                    )}
                    onClick={handleRowClick}
                >
                    <div role="cell" className={BALANCE_INDEX}>
                        {index + 1}
                        {!isDesktop && (
                            <button
                                type="button"
                                ref={triggerRef}
                                aria-label={`Open account ${index + 1} details`}
                                aria-haspopup="dialog"
                                className="absolute inset-0 z-[1] w-full cursor-pointer border-0 bg-transparent p-0 focus-visible:-outline-offset-2"
                            />
                        )}
                    </div>
                    <div role="cell" className="min-w-[6rem] flex-1 lg:min-w-0">
                        <div className="min-w-0" onClick={e => isDesktop && e.stopPropagation()}>
                            <Address
                                className={!isDesktop ? 'text-dk-primary-dark' : ''}
                                pubkey={pubkey}
                                link={isDesktop}
                                fetchTokenLabelInfo
                                noNicknameEditing={!isDesktop}
                                noCopy={!isDesktop}
                            />
                        </div>
                        <span className="mt-0.5 flex flex-wrap gap-x-1.5 empty:hidden lg:ml-5">
                            <AccountBadges index={index} message={message} pubkey={pubkey} account={account} />
                        </span>
                    </div>
                    <div className="ml-auto flex shrink-0 flex-col items-end whitespace-nowrap text-right lg:contents lg:[&>*]:justify-self-end">
                        <span role="cell">
                            <span className="sr-only lg:hidden">Change </span>
                            <BalanceDelta delta={delta} isSol alignDecimals={isDesktop} />
                        </span>
                        <span role="cell">
                            <span className="sr-only lg:hidden">Balance </span>
                            <SolBalance lamports={post} alignDecimals={isDesktop} />
                        </span>
                    </div>

                    <div role="cell" className="hidden shrink-0 items-center lg:flex landscape:flex">
                        <Button
                            aria-expanded={expanded}
                            aria-label={expanded ? 'Collapse account details' : 'Expand account details'}
                            className="-mx-0.5 !size-6 [&_svg]:size-4"
                            onClick={e => {
                                e.stopPropagation();
                                toggleExpanded();
                            }}
                            size="icon"
                            variant="ghost"
                        >
                            <ChevronDown
                                size={16}
                                className={cn(
                                    'text-outer-space-300 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-in-out',
                                    expanded ? 'rotate-180' : 'rotate-0',
                                )}
                            />
                        </Button>
                    </div>
                </div>

                {/* Desktop-only animated reveal; the shared flat layout stacks the KeyValue detail rows. */}
                <div
                    inert={!expanded}
                    className={cn(
                        'hidden lg:grid landscape:grid',
                        'motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200 motion-safe:ease-in-out',
                        expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    )}
                >
                    <div className="min-h-0 overflow-hidden">
                        {expandedState !== 'unmounted' && (
                            <AccountExpandedContent flat address={address} enabled={expanded} />
                        )}
                    </div>
                </div>
            </DataListRow>

            {drawerMounted && (
                <AccountDetailDrawer
                    triggerRef={triggerRef}
                    account={account}
                    index={index}
                    message={message}
                    onOpenChange={setDrawerOpen}
                    open={drawerOpen}
                />
            )}
        </>
    );
});

export function AccountsCard({ signature }: SignatureProps) {
    const details = useTransactionDetails(signature);
    // One breakpoint subscription for the whole card — rows read `isDesktop` as a prop instead of each
    // registering its own matchMedia listeners.
    const { isLandscape, isLg } = useBreakpoint();
    const isDesktop = isLg || isLandscape;

    const transactionWithMeta = details?.data?.transactionWithMeta;
    const message = transactionWithMeta?.transaction.message;
    const meta = transactionWithMeta?.meta;

    const accounts = useMemo(
        () => message?.accountKeys.map(account => ({ account, address: account.pubkey.toBase58() })) ?? [],
        [message?.accountKeys],
    );
    const addresses = useMemo(() => accounts.map(({ address }) => address), [accounts]);

    const sizes = useAccountSizes(addresses);

    const totalAccountSize = useMemo(
        () =>
            addresses.every(address => sizes.has(address))
                ? Array.from(sizes.values()).reduce((total, size) => total + size, 0)
                : undefined,
        [addresses, sizes],
    );

    if (!transactionWithMeta) {
        return null;
    }

    if (!meta || !message) {
        return <ErrorCard text="Transaction metadata is missing" />;
    }

    const accountRows = accounts.map(({ account, address }, index) => {
        const post = meta.postBalances.at(index);
        const pre = meta.preBalances.at(index);
        invariant(post !== undefined && pre !== undefined, `balance index ${index} out of range`);
        return (
            <TransactionAccountRow
                key={address}
                account={account}
                address={address}
                index={index}
                isDesktop={isDesktop}
                message={message}
                post={post}
                pre={pre}
            />
        );
    });

    const footer = totalAccountSize !== undefined && totalAccountSize > 0 && (
        <div className={cn('text-sm text-outer-space-300', ROW_PADDING)}>
            <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                    <span>Total Account Size:</span>
                    <span className="text-white">{totalAccountSize.toLocaleString('en-US')} bytes</span>
                </div>
                <span className="text-xs">
                    Current data. This data may have been different at the time of the transaction.
                </span>
            </div>
        </div>
    );

    return (
        <DataListCard
            id="accounts"
            title="Accounts &amp; SOL balance"
            className="mb-6"
            footer={footer}
            stickyHeader
            header={<BalanceHeader label="Account" details />}
        >
            {accountRows}
        </DataListCard>
    );
}
