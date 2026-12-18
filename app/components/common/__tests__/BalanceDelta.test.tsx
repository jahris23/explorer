import { render, screen } from '@testing-library/react';
import { BigNumber } from 'bignumber.js';
import { describe, expect, it } from 'vitest';

import { BalanceDelta } from '../BalanceDelta';

describe('BalanceDelta', () => {
    it('should keep zero visible without highlighting it as a change', () => {
        render(<BalanceDelta delta={new BigNumber(0)} isSol />);
        expect(screen.getByText('0')).not.toHaveAttribute('data-slot', 'badge');
    });

    it('should keep the SOL unit and precision when lining up changes', () => {
        const { rerender } = render(<BalanceDelta delta={new BigNumber(0)} isSol alignDecimals />);
        expect(screen.getByText('◎0')).toBeVisible();

        rerender(<BalanceDelta delta={new BigNumber(-1)} isSol alignDecimals />);
        expect(screen.getByText('-')).toHaveTextContent('-◎0.000000001');
    });

    it.each([
        [1, '+1', 'success'],
        [-1, '-1', 'default'],
    ] as const)('should show the sign of %i without flagging a debit as an error', (delta, text, tone) => {
        render(<BalanceDelta delta={new BigNumber(delta)} />);
        expect(screen.getByText(text)).toHaveAttribute('data-variant', tone);
    });
});
