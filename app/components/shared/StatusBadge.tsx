// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import * as React from 'react';
import { Info } from 'react-feather';

import { Badge } from '@/app/components/shared/ui/badge';

export type StatusType = 'active' | 'inactive';

interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    status: StatusType;
    label?: string | undefined;
    showIcon?: boolean;
}

export function StatusBadge({ status, showIcon = true, label, ...props }: StatusBadgeProps) {
    const active = status === 'active';
    return (
        <Badge variant={active ? 'success' : 'warning'} {...props}>
            {label ?? (active ? 'Enabled' : 'Disabled')}
            {showIcon && !active && <Info aria-hidden size={16} />}
        </Badge>
    );
}
