export { HistoryCardHeader, type HistoryCardHeaderProps } from './HistoryCardHeader';
export { HistoryCardFooter, HistoryCardFooterContent, type HistoryCardFooterProps } from './HistoryCardFooter';

export const STATUS_BADGE = {
    failed: { label: 'Failed', variant: 'danger' },
    success: { label: 'Success', variant: 'success' },
} as const;
