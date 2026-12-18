'use client';

import { FOCUS_RULE_CLASSES } from '@components/shared/focus-rule';
import { Popover, PopoverContent, PopoverTrigger } from '@components/shared/ui/popover';
import { cn } from '@components/shared/utils';
import { useCluster } from '@entities/cluster';
import { getOwn } from '@shared/lib/object';
import { ClusterStatus } from '@utils/cluster';
import { ChevronDown } from 'react-feather';

import { themeColor } from '@/app/styles/palette';

import { endpointName } from '../lib/endpoint-name';
import { endpointProvenance } from '../lib/endpoint-provenance';
import { ClusterMenu } from './ClusterMenu';
import { PROVENANCE_MARK, UNKNOWN_COLOUR } from './provenance-mark';

const STATUS_STYLE: Record<ClusterStatus, { colour: string; label: string }> = {
    [ClusterStatus.Connected]: { colour: themeColor('muted'), label: 'Connected' },
    [ClusterStatus.Connecting]: { colour: UNKNOWN_COLOUR, label: 'Connecting' },
    [ClusterStatus.Failure]: { colour: themeColor('danger'), label: 'Not connected' },
};

export interface ClusterDropdownProps {
    align?: 'end' | 'start';
    className?: string;
    onOpenChange?: (open: boolean) => void;
    open?: boolean;
}

export function ClusterDropdown({ align = 'end', className, onOpenChange, open }: ClusterDropdownProps) {
    const { status, name, endpoint } = useCluster();

    const label = endpoint ? endpointName(endpoint) : name;
    const { colour: factsColour, label: statusLabel } = getOwn(STATUS_STYLE, status);

    const provenance = endpointProvenance(endpoint?.href);
    const lead = provenance ? getOwn(PROVENANCE_MARK, provenance) : undefined;
    const LeadGlyph = lead?.glyph;
    // The mark is colour and an aria-hidden glyph, so the name has to say it too.
    const described = lead ? `${label} (${lead.label} endpoint)` : label;

    return (
        <Popover {...(open !== undefined && { open })} {...(onOpenChange && { onOpenChange })}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    aria-label={`Cluster: ${described}. ${statusLabel}. Change cluster`}
                    title={`${described} · ${statusLabel}`}
                    className={cn(
                        'group flex h-[2.375rem] min-w-0 cursor-pointer items-center gap-1 overflow-hidden rounded-md border border-solid border-outer-space-700 bg-heavy-metal-800 px-1 text-left leading-none hover:border-outer-space-600 motion-safe:transition-colors xs:px-1.5 sm:px-2',
                        FOCUS_RULE_CLASSES,
                        className,
                    )}
                >
                    <span className="flex min-w-0 flex-1 translate-y-px flex-col items-stretch justify-center gap-0.5">
                        <span className="flex min-w-0 items-center gap-0.5 text-sm leading-none text-white">
                            {lead && LeadGlyph && (
                                <span className="flex shrink-0 items-center" style={{ color: lead.colour }}>
                                    <LeadGlyph size={12} />
                                </span>
                            )}
                            <span className="min-w-0 truncate" style={lead ? { color: lead.colour } : undefined}>
                                {label}
                            </span>
                        </span>
                        <span
                            className="min-w-0 -translate-y-px truncate text-dk-xs uppercase leading-3 xs:tracking-[0.08em]"
                            style={{ color: factsColour }}
                        >
                            {statusLabel}
                        </span>
                    </span>
                    <ChevronDown
                        size="0.875rem"
                        aria-hidden
                        className="hidden shrink-0 translate-y-px text-neutral-400 group-data-[state=open]:rotate-180 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-y-[3px] xs:block"
                    />
                </button>
            </PopoverTrigger>

            <PopoverContent
                align={align}
                sideOffset={4}
                collisionPadding={16}
                className="flex max-h-[var(--radix-popover-content-available-height)] w-[22.5rem] max-w-[calc(100vw-2rem)] flex-col overflow-y-auto overscroll-contain p-1.5 shadow-lg"
            >
                <ClusterMenu onDismiss={() => onOpenChange?.(false)} />
            </PopoverContent>
        </Popover>
    );
}
