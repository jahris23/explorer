import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DataState } from '../DataState';

it('should announce loading and empty states without a retry action', () => {
    const { rerender } = render(<DataState variant="loading">Loading</DataState>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    rerender(<DataState>No transactions</DataState>);
    expect(screen.getByRole('status')).toHaveTextContent('No transactions');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

it('should retry a failed request from the labelled action', () => {
    const retry = vi.fn();
    render(
        <DataState variant="error" retry={retry} retryText="Reload">
            Failed
        </DataState>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(retry).toHaveBeenCalledOnce();
});
