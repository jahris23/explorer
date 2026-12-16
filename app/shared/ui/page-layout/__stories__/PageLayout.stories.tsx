import type { Meta, StoryObj } from '@storybook-config/types';
import Link from 'next/link';

import { Badge } from '@/app/components/shared/ui/badge';
import { GridTableCard } from '@/app/shared/ui/grid-table';
import { KeyValue } from '@/app/shared/ui/key-value';
import { OverviewCard } from '@/app/shared/ui/OverviewCard';

import { PageHeader } from '../PageHeader';
import { PageLayout } from '../PageLayout';
import { PageSections } from '../PageSections';

const meta = {
    component: PageLayout,
    parameters: {
        docs: {
            description: {
                component:
                    'PageLayout sets the gutters. PageSections spaces the sections. Use one rule under the heading and right-align comparable amounts.',
            },
        },
        layout: 'fullscreen',
    },
    tags: ['autodocs', 'test'],
    title: 'Design System/Page Layout',
} satisfies Meta<typeof PageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

const accounts = [
    { balance: '1.749995', change: '−0.250005', name: 'Fee payer' },
    { balance: '0.25', change: '+0.25', name: 'Recipient' },
    { balance: '0.000000001', change: '0', name: 'System Program' },
];

export const Default = {
    render: args => (
        <PageLayout {...args}>
            <PageHeader eyebrow="Details" title="Transaction" />
            <PageSections>
                <OverviewCard title="Summary">
                    <KeyValue label="Status">
                        <Badge ui="dashkit" variant="success" tone="dot">
                            Success
                        </Badge>
                    </KeyValue>
                    <KeyValue label="Slot">
                        <Link className="font-mono" href="/block/482208807">
                            482,208,807
                        </Link>
                    </KeyValue>
                    <KeyValue label="Fee">0.000005 SOL</KeyValue>
                </OverviewCard>
                <GridTableCard
                    title="Accounts & SOL balance"
                    ariaLabel="Accounts and SOL balance"
                    gridTemplate="grid-cols-[2fr_1fr_1fr]"
                    mobile="stack"
                    rows={accounts}
                    getRowKey={row => row.name}
                    columns={[
                        { header: 'Account', render: row => row.name },
                        {
                            cell: { font: 'mono' },
                            cellClassName: 'justify-end',
                            header: <span className="ml-auto">Change</span>,
                            render: row => row.change,
                        },
                        {
                            cell: { font: 'mono' },
                            cellClassName: 'justify-end',
                            header: <span className="ml-auto">Balance</span>,
                            render: row => row.balance,
                        },
                    ]}
                />
            </PageSections>
        </PageLayout>
    ),
} satisfies Story;

export const FullWidth: Story = { ...Default, args: { width: 'full' } };
