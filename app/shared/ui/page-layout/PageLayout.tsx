import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cnPrefixed } from '@/app/components/shared/utils';
import { pageContainerVariants } from '@/app/shared/ui/page-container/PageContainer';

const pageLayoutVariants = cva(
    [pageContainerVariants(), 'flex flex-col pt-section selection:bg-neutral-200 selection:text-neutral-950'],
    {
        defaultVariants: { width: 'default' },
        variants: {
            width: {
                default: '',
                full: 'max-w-none',
            },
        },
    },
);

export interface PageLayoutProps
    extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof pageLayoutVariants> {}

const PageLayout = React.forwardRef<HTMLDivElement, PageLayoutProps>(({ className, width, ...props }, ref) => (
    <div ref={ref} className={cnPrefixed(pageLayoutVariants({ width }), className)} {...props} />
));
PageLayout.displayName = 'PageLayout';

export { PageLayout, pageLayoutVariants };
