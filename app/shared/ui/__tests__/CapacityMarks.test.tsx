import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { CapacityMarks } from '../CapacityMarks';

it('should preserve a partial mark for a fraction of large integer quantities', () => {
    render(<CapacityMarks value={300000000000000000n} total={800000000000000000n} />);
    expect(screen.getByTestId('capacity-fill')).toHaveStyle({ width: '37.5%' });
});

it.each([
    [0, 0],
    [11, 10],
    [-1, 10],
])('should omit an invalid ratio of %i to %i', (value, total) => {
    render(<CapacityMarks value={value} total={total} />);
    expect(screen.queryByTestId('capacity-fill')).not.toBeInTheDocument();
});
