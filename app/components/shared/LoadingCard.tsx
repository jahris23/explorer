// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import React from 'react';

import { cnPrefixed } from '@/app/components/shared/utils';
import { baseCardVariants } from '@/app/shared/ui/Card';
import { DataState } from '@/app/shared/ui/DataState';

export function LoadingCard({ className, message }: React.HTMLAttributes<unknown> & { message?: string }) {
    return (
        <div className={cnPrefixed(baseCardVariants({ ui: 'dashkit', variant: 'section' }), className)}>
            <DataState density="compact" variant="loading">
                {message || 'Loading'}
            </DataState>
        </div>
    );
}
