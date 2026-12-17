import React from 'react';

import { KeyValue } from '@/app/shared/ui/key-value';
import { STACKED_LABEL_WIDTH } from '@/app/shared/ui/spacing';

/** Compact, white-value KeyValue row shared by the transaction drawer and the mobile history rows. */
export function CompactKeyValue({
    label,
    trailing,
    divider = true,
    children,
}: {
    label: React.ReactNode;
    trailing?: React.ReactNode;
    divider?: boolean;
    children?: React.ReactNode;
}) {
    return (
        <KeyValue
            density="compact"
            align="start"
            divider={divider}
            labelWidth={STACKED_LABEL_WIDTH}
            valueClassName="text-white"
            trailing={trailing}
            label={label}
        >
            {children}
        </KeyValue>
    );
}
