import type { HistoryRow } from '@features/transaction-history';
import type { TransactionError } from '@solana/web3.js';

export type TransactionRow = {
    slot: number;
    signature: string;
    err: TransactionError | null;
    blockTime: number | null | undefined;
    signatureInfo: HistoryRow;
};

export function getTransactionRows(transactions: HistoryRow[]): TransactionRow[] {
    return transactions.map(transaction => ({
        blockTime: transaction.blockTime,
        err: transaction.err,
        signature: transaction.signature,
        signatureInfo: transaction,
        slot: transaction.slot,
    }));
}
