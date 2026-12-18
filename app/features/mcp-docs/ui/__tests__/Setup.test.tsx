import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { Setup } from '../Setup';

it('should update the setup instructions from the compact client picker', () => {
    render(<Setup disabled isRestricted={false} origin="https://example.com" />);
    expect(screen.getByText('This endpoint is unavailable', { exact: false })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Configure your server' })).toHaveAttribute(
        'href',
        expect.stringContaining('#environment'),
    );
    expect(screen.queryByRole('button', { name: 'Copy to clipboard' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'MCP client' }), { target: { value: 'cursor' } });
    expect(screen.getByText('Settings → MCP lists', { exact: false })).toBeInTheDocument();
});
