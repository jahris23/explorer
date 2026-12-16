import { BookOpen, MessageSquare, Terminal, Tool } from 'react-feather';

import { pageContainerVariants } from '@/app/shared/ui/page-container/PageContainer';

export const GUTTER = pageContainerVariants();

export const BAND_RULE = 'border-0 border-t border-solid border-dark-border';

export const MONO_LABEL = 'font-mono text-xs uppercase tracking-widest';

export const SECTIONS = [
    { Icon: Terminal, id: 'setup', kicker: 'Setup' },
    { Icon: BookOpen, id: 'instructions', kicker: 'Instructions' },
    { Icon: Tool, id: 'tools', kicker: 'Tools' },
    { Icon: MessageSquare, id: 'examples', kicker: 'Examples' },
] as const;

export enum EndpointState {
    Checking = 'checking',
    Ready = 'ready',
    Restricted = 'restricted',
    Blocked = 'blocked',
    Disabled = 'disabled',
}

export type EndpointStatus = { state: EndpointState; ms?: number };
