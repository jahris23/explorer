import { cnPrefixed } from '@components/shared/utils';

import { DATA_LIST_HEADER } from '@/app/shared/ui/DataListCard';

export const BALANCE_COLUMNS =
    'lg:grid-cols-[1.625rem_minmax(0,1fr)_minmax(13rem,21%)_minmax(14rem,24%)_1.25rem] lg:gap-3';
export const BALANCE_ROW = 'lg:[&_:focus-visible]:scroll-mt-[calc(var(--sticky-header-height,0px)+3rem)]';
export const BALANCE_INDEX = 'w-5 shrink-0 text-right font-mono text-outer-space-300 lg:w-auto';

export function BalanceHeader({ label }: { label: string }) {
    return (
        <div
            className={cnPrefixed(
                DATA_LIST_HEADER,
                BALANCE_COLUMNS,
                'sticky top-[var(--sticky-header-height,0px)] z-[1] hidden text-right text-outer-space-200 lg:grid',
            )}
        >
            <span>#</span>
            <span className="text-left">{label}</span>
            <span>Change</span>
            <span>Balance</span>
        </div>
    );
}
