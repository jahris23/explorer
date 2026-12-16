import { lamportsToSolString, SOL_DECIMALS } from '@utils/index';

export function SolBalance({ lamports, alignDecimals }: { lamports: number | bigint; alignDecimals?: boolean }) {
    const amount = lamportsToSolString(lamports);
    if (!alignDecimals) return <span className="font-mono">◎{amount}</span>;

    // Reserve room for the decimal point and nine digits without adding zeros to the copied value.
    const point = amount.indexOf('.');
    const used = point === -1 ? 0 : amount.length - point;
    return (
        <span className="whitespace-nowrap font-mono" style={{ paddingInlineEnd: `${SOL_DECIMALS + 1 - used}ch` }}>
            ◎{amount}
        </span>
    );
}
