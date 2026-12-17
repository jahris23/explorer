import { cva } from 'class-variance-authority';
import React from 'react';

import { Button } from '@/app/components/shared/ui/button';
import { cn } from '@/app/components/shared/utils';
import { NormalizedAlertCircle } from '@/app/shared/ui/icons/normalized';

export const INSPECTOR_INPUT_LABEL = 'Inspector input';

const textareaVariants = cva(
    [
        'block min-h-[126px] w-full resize-none rounded-lg border border-solid bg-heavy-metal-900 px-4 py-3 [@media(max-width:360px)]:min-h-[9.25rem]',
        'font-mono text-base leading-6 text-white placeholder:text-muted sm:text-sm sm:leading-6',
        'focus:outline-none focus-visible:ring-1',
    ],
    {
        defaultVariants: { invalid: false },
        variants: {
            invalid: {
                false: 'border-outer-space-700 focus:border-accent focus-visible:ring-accent',
                true: 'border-destructive focus-visible:ring-destructive',
            },
        },
    },
);

export type BaseInspectorInputProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'aria-label'> & {
    error?: string | undefined;
    hasValue: boolean;
    onClear: () => void;
};

export const BaseInspectorInput = React.forwardRef<HTMLTextAreaElement, BaseInspectorInputProps>(
    ({ error, hasValue, onClear, className, ...props }, ref) => {
        const errorId = React.useId();
        return (
            <div className="flex flex-col gap-2">
                <textarea
                    ref={ref}
                    aria-label={INSPECTOR_INPUT_LABEL}
                    aria-describedby={error ? errorId : undefined}
                    spellCheck={false}
                    autoCapitalize="none"
                    aria-invalid={error ? true : undefined}
                    className={cn(textareaVariants({ invalid: Boolean(error) }), className)}
                    {...props}
                />
                {(error || hasValue) && (
                    <div className="flex items-start justify-between gap-3">
                        {error ? (
                            <div
                                id={errorId}
                                className="flex min-w-0 items-start gap-1.5 text-sm leading-5 text-destructive [overflow-wrap:anywhere]"
                                role="alert"
                            >
                                <NormalizedAlertCircle className="mt-0.5 shrink-0" />
                                <span>{error}</span>
                            </div>
                        ) : (
                            <span />
                        )}
                        {hasValue && (
                            <Button variant="outline" size="sm" type="button" onClick={onClear} className="shrink-0">
                                Clear
                            </Button>
                        )}
                    </div>
                )}
            </div>
        );
    },
);
BaseInspectorInput.displayName = 'BaseInspectorInput';
