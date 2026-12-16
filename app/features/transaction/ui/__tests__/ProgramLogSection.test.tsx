import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';

import { DEFAULT_SIGNATURE, MOCK_PARSED_TX, MOCK_STATUS } from '../__fixtures__/transaction';
import { withTransactionProviders } from '../__fixtures__/withTransactionProviders';
import { ProgramLogSection } from '../ProgramLogSection';

vi.mock('next/navigation');

test('should switch between linked instructions and the original log messages', async () => {
    const wrapper = withTransactionProviders(
        { [DEFAULT_SIGNATURE]: MOCK_PARSED_TX },
        { [DEFAULT_SIGNATURE]: MOCK_STATUS },
    );
    render(<ProgramLogSection signature={DEFAULT_SIGNATURE} />, { wrapper });
    const parsed = screen.getByRole('button', { name: 'Parsed', pressed: true });
    const raw = screen.getByRole('button', { name: 'RAW', pressed: false });

    await userEvent.click(raw);
    expect(raw).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Program log: Transfer of 1 SOL', { exact: false }).textContent).toBe(
        JSON.stringify(MOCK_PARSED_TX.data?.transactionWithMeta?.meta?.logMessages, null, 2),
    );

    await userEvent.click(parsed);
    expect(parsed).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('link')).toHaveAttribute('href', '#ix-1');
});
