import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DeveloperResources } from '../DeveloperResources';

describe('DeveloperResources', () => {
    it('should expose all five shortcuts in order without carousel controls', () => {
        render(<DeveloperResources />);
        const gallery = within(screen.getByRole('region', { name: 'Build on Solana' }));

        expect(gallery.queryByRole('button')).not.toBeInTheDocument();
        expect(gallery.getByRole('link', { name: 'Transactions' })).toHaveAccessibleDescription('Build, sign and send');
        expect(gallery.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([
            'https://solana.com/developers',
            'https://solana.com/docs/core/transactions',
            'https://solana.com/docs/core',
            'https://solana.com/docs/tools',
            'https://solana.com/docs/intro/quick-start',
            'https://jobs.solana.com/jobs',
        ]);
    });
});
