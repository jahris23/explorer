import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { SolBalance } from '../SolBalance';

it.each([
    [0n, '◎0', '10ch'],
    [5_000n, '◎0.000005', '3ch'],
    [5_074n, '◎0.000005074', '0ch'],
    [12_500_000_000n, '◎12.5', '8ch'],
] as const)('should align %s lamports without changing the displayed value', (lamports, text, padding) => {
    const { rerender } = render(<SolBalance lamports={lamports} alignDecimals />);
    expect(screen.getByText(text).style.paddingInlineEnd).toBe(padding);

    rerender(<SolBalance lamports={lamports} />);
    expect(screen.getByText(text).style.paddingInlineEnd).toBe('');
});
