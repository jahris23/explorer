import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Copyable } from '../Copyable';

describe('Copyable', () => {
    it('should copy the full value by keyboard without opening the row or moving focus', async () => {
        const user = userEvent.setup();
        const open = vi.fn();
        render(
            <div onClick={open}>
                <Copyable text="123456789" noun="signature">
                    123…789
                </Copyable>
            </div>,
        );

        await user.tab();
        await user.keyboard('{Enter}');

        expect(await navigator.clipboard.readText()).toBe('123456789');
        expect(screen.getByRole('button', { name: 'Copied signature' })).toHaveFocus();
        expect(open).not.toHaveBeenCalled();
    });

    it('should complete a pending copy when the data arrives', async () => {
        const user = userEvent.setup();
        const { rerender } = render(<Copyable text={null} />);
        await user.click(screen.getByRole('button', { name: 'Copy value' }));
        expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');

        rerender(<Copyable text="ready" />);
        await screen.findByRole('button', { name: 'Copied value' });
        expect(await navigator.clipboard.readText()).toBe('ready');
    });
});
