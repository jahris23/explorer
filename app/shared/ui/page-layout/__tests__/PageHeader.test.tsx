import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { PageHeader, RecordId } from '../PageHeader';

describe('PageHeader', () => {
    it('should render the title as the page h1', () => {
        render(<PageHeader title="Transaction" />);

        expect(screen.getByRole('heading', { level: 1, name: 'Transaction' })).toBeInTheDocument();
    });

    it('should render the eyebrow when provided and omit it otherwise', () => {
        const { rerender } = render(<PageHeader eyebrow="Details" title="Transaction" />);
        expect(screen.getByText('Details')).toBeInTheDocument();

        rerender(<PageHeader title="Transaction" />);
        expect(screen.queryByText('Details')).not.toBeInTheDocument();
    });

    it('should group slot digits and preserve both ends of a case-sensitive identifier', () => {
        const { rerender } = render(<RecordId value={482208807} />);
        expect(screen.getByText('482,208,807')).toBeInTheDocument();
        rerender(<RecordId value="aBcDe987654321vWXYZ" />);
        expect(screen.getByText('aBcDe…vWXYZ')).toHaveAttribute('aria-hidden', 'true');
    });

    it('should leave one section gap below the title', () => {
        render(<PageHeader title="Block" />);
        const header = screen.getByRole('banner');

        expect(header).toHaveClass('mb-section', 'gap-1.5');
        expect(header).not.toHaveClass('-mb-6');
    });

    it('should scale the title down when size is sm', () => {
        render(<PageHeader size="sm" title="Transaction" />);

        expect(screen.getByRole('heading', { level: 1 })).toHaveClass('text-xl', 'md:text-2xl');
    });

    it('should render additional children after the title', () => {
        render(
            <PageHeader title="Transaction">
                <p>subtitle</p>
            </PageHeader>,
        );

        expect(screen.getByText('subtitle')).toBeInTheDocument();
    });

    it('should merge a custom className and forward the ref to the header element', () => {
        const ref = createRef<HTMLElement>();
        render(<PageHeader ref={ref} className="custom-class" title="Transaction" />);

        expect(screen.getByRole('banner')).toHaveClass('custom-class', 'flex');
        expect(ref.current?.tagName).toBe('HEADER');
    });
});
