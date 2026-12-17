import { cnPrefixed } from '@components/shared/utils';

import { DATA_LIST_HEADER } from '@/app/shared/ui/DataListCard';

export const BALANCE_COLUMNS =
    'lg:grid-cols-[1.625rem_minmax(0,1fr)_minmax(13rem,21%)_minmax(14rem,24%)_1.25rem] lg:gap-3';
export const BALANCE_ROW = 'lg:[&_:focus-visible]:scroll-mt-[calc(var(--sticky-header-height,0px)+3rem)]';
export const BALANCE_INDEX = 'w-5 shrink-0 text-right font-mono text-outer-space-300 lg:w-auto';

export function BalanceHeader({ label, details }: { label: string; details?: boolean }) {
    return (
        <div
            role="row"
            className={cnPrefixed(
                DATA_LIST_HEADER,
                BALANCE_COLUMNS,
                'sticky top-[var(--sticky-header-height,0px)] z-[1] hidden text-right lg:grid',
            )}
        >
            <span role="columnheader">#</span>
            <span role="columnheader" className={cnPrefixed('text-left', details && 'pl-5')}>
                {label}
            </span>
            <span role="columnheader">Change</span>
            <span role="columnheader">Balance</span>
            {details && (
                <span role="columnheader" className="sr-only">
                    Details
                </span>
            )}
        </div>
    );
}
