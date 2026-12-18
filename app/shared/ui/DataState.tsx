import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';

import { Button } from '@/app/components/shared/ui/button';

const state = cva(
    'flex flex-wrap items-center justify-center gap-2 px-3 text-center text-sm [overflow-wrap:anywhere]',
    {
        defaultVariants: { density: 'default', variant: 'empty' },
        variants: {
            density: { compact: 'py-2.5', default: 'py-6' },
            variant: { empty: 'text-muted', error: 'font-medium text-destructive', loading: 'text-muted' },
        },
    },
);

type DataStateProps = VariantProps<typeof state> & {
    children: ReactNode;
    retry?: (() => void) | undefined;
    retryText?: string | undefined;
};

export function DataState({ children, variant, density, retry, retryText = 'Try Again' }: DataStateProps) {
    return (
        <div role="status" className={state({ density, variant })}>
            {variant === 'loading' && <span aria-hidden className="spinner-grow spinner-grow-xs shrink-0" />}
            {children}
            {retry && (
                <Button type="button" variant="outline" size="sm" className="w-full md:w-auto" onClick={retry}>
                    {retryText}
                </Button>
            )}
        </div>
    );
}
