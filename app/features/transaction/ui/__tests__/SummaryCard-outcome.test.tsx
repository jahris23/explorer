import { mockTransactionStatus } from '@storybook-config/__fixtures__/transactions';
import { render, screen } from '@testing-library/react';

import { AutoRefresh } from '@/app/shared/lib/use-auto-refresh';

import { DEFAULT_SIGNATURE, MOCK_FAILED_TX } from '../__fixtures__/transaction';
import { withTransactionProviders } from '../__fixtures__/withTransactionProviders';
import { SummaryCard } from '../SummaryCard';

vi.mock('next/navigation', () => import('@/app/__tests__/next-navigation'));

describe('SummaryCard outcome', () => {
    it('should show the failed outcome and the instruction error together', () => {
        const Wrapper = withTransactionProviders(
            { [DEFAULT_SIGNATURE]: MOCK_FAILED_TX },
            { [DEFAULT_SIGNATURE]: mockTransactionStatus({ err: { InstructionError: [0, 'InsufficientFunds'] } }) },
        );

        render(
            <Wrapper>
                <SummaryCard signature={DEFAULT_SIGNATURE} autoRefresh={AutoRefresh.Inactive} />
            </Wrapper>,
        );

        expect(screen.getByText('Failed')).toBeInTheDocument();
        expect(screen.getByText('Instruction #1: insufficient funds for instruction')).toBeInTheDocument();
        expect(screen.getByText('Finalized (MAX Confirmations)')).toBeInTheDocument();
    });

    it('should preserve a zero custom program error code', () => {
        const Wrapper = withTransactionProviders(
            { [DEFAULT_SIGNATURE]: MOCK_FAILED_TX },
            { [DEFAULT_SIGNATURE]: mockTransactionStatus({ err: { InstructionError: [0, { Custom: 0 }] } }) },
        );

        render(
            <Wrapper>
                <SummaryCard signature={DEFAULT_SIGNATURE} autoRefresh={AutoRefresh.Inactive} />
            </Wrapper>,
        );

        expect(screen.getByText('Instruction #1: custom program error: 0')).toBeInTheDocument();
    });
});
