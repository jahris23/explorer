'use client';

import { useState } from 'react';
import { Check, ExternalLink } from 'react-feather';

import { CardTabs } from '@/app/shared/ui/card-tabs';

import { SETUP_CLIENTS } from '../lib/setup-clients';
import { CodeCard } from './CodeCard';
import { BandIntro } from './NumberedBand';

const MCP_README = 'https://github.com/solana-foundation/explorer/blob/master/app/mcp/README.md';

export function Setup({
    disabled,
    isRestricted,
    origin,
}: {
    disabled?: boolean;
    isRestricted: boolean;
    origin: string;
}) {
    const [client, setClient] = useState(SETUP_CLIENTS[0]?.id);
    const active = SETUP_CLIENTS.find(candidate => candidate.id === client) ?? SETUP_CLIENTS[0];
    if (!active) return undefined;

    return (
        <>
            <BandIntro title={disabled ? 'Run the server first' : 'Pick your client, paste one line'}>
                {disabled ? (
                    <>
                        This endpoint is unavailable.{' '}
                        <a
                            href={`${MCP_README}#environment`}
                            className="inline-block min-h-6 leading-6 text-dark-accent underline underline-offset-4 hover:bg-accent/10"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Configure your server
                        </a>{' '}
                        and redeploy. Replace the example URL below with your server URL, then ask your agent to run{' '}
                        <code>ping</code>.
                    </>
                ) : isRestricted ? (
                    'Choose your client and replace <access-key> in the configuration below.'
                ) : (
                    'Choose your client and copy the configuration. No API key required.'
                )}
            </BandIntro>
            {isRestricted && (
                <p className="m-0 flex w-full flex-wrap items-baseline gap-x-1.5 gap-y-1 rounded-lg border border-solid border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm leading-5 text-amber-200">
                    This endpoint is gated — the snippets include an Authorization header; swap
                    <code className="font-mono text-amber-100">&lt;access-key&gt;</code> for the key this deployment was
                    configured with.
                    <a
                        href={MCP_README}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-dark-accent no-underline"
                    >
                        How to run
                        <ExternalLink size={12} aria-hidden />
                    </a>
                </p>
            )}
            <p className="m-0 text-sm leading-5 text-heavy-metal-300">
                {isRestricted ? (active.restrictedWhere ?? active.where) : active.where}
            </p>
            <CodeCard
                code={active.snippet(disabled ? 'https://your-server.example' : origin, isRestricted)}
                copyable={!disabled}
                header={
                    <>
                        <select
                            aria-label="MCP client"
                            value={active.id}
                            onChange={event => setClient(event.target.value)}
                            className="h-10 min-w-0 flex-1 border-0 bg-transparent text-sm text-white sm:hidden"
                        >
                            {SETUP_CLIENTS.map(item => (
                                <option key={item.id} value={item.id} className="bg-dark-background">
                                    {item.label}
                                </option>
                            ))}
                        </select>
                        <div className="hidden min-w-0 flex-1 sm:flex">
                            <CardTabs items={SETUP_CLIENTS} onChange={setClient} value={active.id} />
                        </div>
                    </>
                }
            />
            <p className="m-0 flex w-full items-start gap-2.5 text-sm leading-5 text-heavy-metal-300">
                <Check size={14} aria-hidden className="mt-1 shrink-0 text-dark-accent" />
                {active.verify}
            </p>
        </>
    );
}
