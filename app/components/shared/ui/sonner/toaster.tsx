// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import { Toaster as Sonner, type ToasterProps } from 'sonner';

import { cn } from '@/app/components/shared/utils';

type Props = ToasterProps;

export const Toaster = ({ toastOptions, ...props }: Props) => {
    return (
        <Sonner
            className="toaster group"
            toastOptions={{
                className: cn(
                    '!px-4 !py-2',
                    'data-[type=success]:!border-dk-success-on-dark data-[type=success]:!text-dk-success-on-dark',
                    'data-[type=error]:!border-destructive data-[type=error]:!text-destructive',
                ),
                classNames: { description: '!text-neutral-400' },
                ...toastOptions,
            }}
            style={
                {
                    '--normal-bg': 'var(--background)',
                    '--normal-border': 'var(--border)',
                    '--normal-text': 'var(--foreground)',
                } as React.CSSProperties
            }
            {...props}
        />
    );
};
