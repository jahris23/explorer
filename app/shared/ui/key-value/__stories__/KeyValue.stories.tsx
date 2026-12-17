import type { Meta, StoryObj } from '@storybook-config/types';
import { expect, within } from 'storybook/test';

import { Copyable } from '@/app/components/common/Copyable';

import { KeyValue } from '../KeyValue';

const meta: Meta<typeof KeyValue> = {
    args: {
        children: '11111111111111111111111111111111',
        label: 'Address',
    },
    component: KeyValue,
    tags: ['autodocs', 'test'],
    title: 'Shared/KeyValue',
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Comfortable: Story = {
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByText('Address')).toBeVisible();
        await expect(canvas.getByText('11111111111111111111111111111111')).toBeVisible();
    },
};

export const Compact: Story = {
    args: { density: 'compact', label: 'Block' },
};

export const WithTrailing: Story = {
    args: {
        label: 'Balance',
        trailing: <span className="text-xs text-outer-space-300">SOL</span>,
    },
};

export const Rows: Story = {
    play: async ({ canvasElement }) => {
        const { getByText } = within(canvasElement);
        const label = getByText('Address').getBoundingClientRect();
        const value = getByText('11111111111111111111111111111111').getBoundingClientRect();
        const balance = getByText('4.2069').getBoundingClientRect();

        await expect(value.top).toBe(label.top);
        await expect(value.left).toBe(balance.left);
    },
    render: () => (
        <div className="max-w-lg">
            <KeyValue label="Address">
                <Copyable text="11111111111111111111111111111111">
                    <span>11111111111111111111111111111111</span>
                </Copyable>
            </KeyValue>
            <KeyValue label="Balance (SOL)">
                <span>4.2069</span>
            </KeyValue>
            <KeyValue label="Executable">Yes</KeyValue>
            <KeyValue label="A very long label that has to wrap onto several lines to fit">value</KeyValue>
        </div>
    ),
};
