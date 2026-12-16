import { render, screen } from '@testing-library/react';
import { BigNumber } from 'bignumber.js';
import { describe, expect, it } from 'vitest';

import { BalanceDelta } from '../BalanceDelta';

describe('BalanceDelta', () => {
    it('should keep zero visible without highlighting it as a change', () => {
        render(<BalanceDelta delta={new BigNumber(0)} isSol />);
        expect(screen.getByText('+0')).not.toHaveAttribute('data-slot', 'badge');
    });

    it.each([
        [1, '+1', 'success'],
        [-1, '-1', 'warning'],
    ] as const)('should show the sign and direction of %i', (delta, text, tone) => {
        render(<BalanceDelta delta={new BigNumber(delta)} />);
        expect(screen.getByText(text)).toHaveAttribute('data-variant', tone);
    });
});
