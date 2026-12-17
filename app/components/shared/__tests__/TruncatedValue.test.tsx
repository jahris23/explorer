import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TruncatedValue } from '../TruncatedValue';

describe('TruncatedValue', () => {
    it('should clip long signatures without making the copy button area scrollable', () => {
        const value = 'KM5m2abcde717er';
        const { container } = render(<TruncatedValue value={value} noun="signature" href={`/tx/${value}`} />);

        // eslint-disable-next-line testing-library/no-node-access -- the overflow rule belongs to the unlabelled wrapper.
        expect(container.firstElementChild).toHaveClass('overflow-clip', '[overflow-clip-margin:6px]');
        expect(screen.getByRole('link', { name: value })).toHaveTextContent('KM5m2…717er');
        expect(screen.getByRole('button', { name: 'Copy signature' })).toHaveClass('icon-action');
    });
});
