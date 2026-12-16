// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '../utils';

const inputVariants = cva(
    cn(
        'flex h-9 w-full rounded border border-solid border-neutral-700 px-3 py-2 font-mono text-sm font-normal text-white placeholder:text-muted',
        'hover:enabled:border-neutral-500 disabled:cursor-not-allowed disabled:opacity-50',
        'aria-[invalid=true]:!border-destructive aria-[invalid=true]:focus-visible:outline-destructive',
    ),
    {
        defaultVariants: {
            variant: 'default',
        },
        variants: {
            variant: {
                dark: 'bg-heavy-metal-900',
                default: 'bg-transparent',
            },
        },
    },
);

export interface InputProps extends React.ComponentProps<'input'>, VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, variant, ...props }, ref) => {
    return <input type={type} className={cn(inputVariants({ variant }), className)} ref={ref} {...props} />;
});
Input.displayName = 'Input';

export { Input, inputVariants };
