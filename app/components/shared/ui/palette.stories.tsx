import type { Meta, StoryObj } from '@storybook-config/types';

import { DataState } from '@/app/shared/ui/DataState';
import { KeyValue } from '@/app/shared/ui/key-value';
import { PageHeader } from '@/app/shared/ui/page-layout';
import { lightPalette, palette } from '@/app/styles/palette';

import { Badge } from './badge';
import { Button } from './button';
import { Input } from './input';

const meta: Meta = {
    parameters: {
        a11y: { test: 'error' },
        docs: {
            canvas: { sourceState: 'none' },
            description: {
                component:
                    'Teal links, blue slots and epochs, violet programs. Mint highlights focus and live data. Pair status colors with labels.',
            },
        },
    },
    tags: ['autodocs', 'test'],
    title: 'Design System/Palette',
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Foundation: Story = {
    render: () => (
        <div className="grid gap-6 sm:grid-cols-2">
            {Object.entries({ Dark: palette, Light: lightPalette }).map(([mode, theme]) => (
                <section key={mode} className="p-4" style={{ backgroundColor: theme.canvas, color: theme.text }}>
                    <h2 className="mb-3 text-base">{mode}</h2>
                    {Object.entries(theme).map(([name, value]) => (
                        <div key={name} className="flex items-center gap-3 py-1 text-sm">
                            <span
                                aria-hidden
                                className="size-5 rounded-sm border"
                                style={{ backgroundColor: value, borderColor: theme.border }}
                            />
                            {name}
                            <code className="ml-auto bg-transparent p-0" style={{ color: theme.muted }}>
                                {value}
                            </code>
                        </div>
                    ))}
                </section>
            ))}
        </div>
    ),
};

export const FontFamily: Story = {
    render: () => (
        <>
            <PageHeader eyebrow="Details" title="Block" />
            <h2 className="section-title">Processed transactions</h2>
            <div className="metric my-3">12,856</div>
            <KeyValue label="Slot">
                <span className="font-mono">482,208,807</span>
            </KeyValue>
            <KeyValue label="Compute units">15,555,669</KeyValue>
        </>
    ),
};

export const Controls: Story = {
    render: () => (
        <div className="flex flex-wrap items-center gap-3">
            <Button active aria-pressed>
                30m
            </Button>
            <Button aria-pressed={false}>2h</Button>
            <Button disabled>Refresh</Button>
            <Badge ui="dashkit" tone="dot" variant="success">
                Success
            </Badge>
            <Badge ui="dashkit" tone="dot" variant="warning">
                Unavailable
            </Badge>
            <Badge ui="dashkit" tone="dot" variant="danger">
                Failed
            </Badge>
            <Badge ui="dashkit" variant="info">
                Info
            </Badge>
            <Input className="max-w-56" aria-label="Slot" placeholder="Slot" />
            <Input className="max-w-56" aria-label="Invalid slot" aria-invalid defaultValue="-1" />
        </div>
    ),
};

export const States: Story = {
    render: () => (
        <>
            <DataState variant="loading">Loading transactions</DataState>
            <DataState>No transactions found</DataState>
            <DataState variant="error" retry={() => {}}>
                Failed to fetch transactions
            </DataState>
        </>
    ),
};
