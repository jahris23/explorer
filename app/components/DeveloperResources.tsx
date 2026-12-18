'use client';

import { CollapsibleSection } from '@components/shared/ui/collapsible-section';
import type { ReactNode } from 'react';
import { ArrowUpRight } from 'react-feather';

import { ExternalLink } from '@/app/components/shared/ui/external-link';

import { ResourcePreview } from './DeveloperResourcePreviews';

type Resource = {
    title: string;
    description: string;
    link: string;
    preview?: ReactNode;
};

const DEFAULT_RESOURCES: Resource[] = [
    {
        description: 'Build, sign and send',
        link: 'https://solana.com/docs/core/transactions',
        preview: <ResourcePreview name="transactions" />,
        title: 'Transactions',
    },
    {
        description: 'Accounts and programs',
        link: 'https://solana.com/docs/core',
        preview: <ResourcePreview name="coreConcepts" />,
        title: 'Core Concepts',
    },
    {
        description: 'APIs, SDKs and CLI',
        link: 'https://solana.com/docs/tools',
        preview: <ResourcePreview name="developerTools" />,
        title: 'Developer Tools',
    },
    {
        description: 'Your first program',
        link: 'https://solana.com/docs/intro/quick-start',
        preview: <ResourcePreview name="quickStart" />,
        title: 'Quick Start',
    },
    {
        description: 'Open positions',
        link: 'https://jobs.solana.com/jobs',
        preview: <ResourcePreview name="jobs" />,
        title: 'Solana Jobs',
    },
];

export function DeveloperResources({ resources = DEFAULT_RESOURCES }: { resources?: Resource[] }) {
    return (
        <CollapsibleSection
            id="developer-resources"
            title="Build on Solana"
            actions={
                <ExternalLink
                    href="https://solana.com/developers"
                    className="inline-flex min-h-6 items-center gap-1 text-sm"
                >
                    All resources <ArrowUpRight aria-hidden size={14} />
                </ExternalLink>
            }
            actionsLayout="wrap"
            collapsible={false}
            fill
            sectionClassName="scroll-mt-6"
            className="flex flex-wrap justify-center gap-y-4 pb-1"
        >
            {resources.map(({ title, description, link, preview }) => (
                <ExternalLink
                    key={link}
                    href={link}
                    title={description}
                    className="group flex w-1/3 flex-col items-center gap-1 text-center text-dk-sm text-white hover:!no-underline focus-visible:!no-underline focus-visible:!outline-none sm:w-1/5 md:font-mono md:text-sm"
                >
                    {preview}
                    <span className="px-0.5 group-hover:bg-accent group-hover:text-dark-background group-focus-visible:bg-accent group-focus-visible:text-dark-background group-focus-visible:outline group-focus-visible:outline-1 group-focus-visible:outline-offset-2 group-focus-visible:outline-accent md:px-1">
                        {title}
                    </span>
                </ExternalLink>
            ))}
        </CollapsibleSection>
    );
}
