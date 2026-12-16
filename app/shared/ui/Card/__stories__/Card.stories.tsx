// Story stub kept at title `Components/Shared/UI/Card` so existing visual-regression
// screenshots (keyed off the story id) keep matching during the dashkit migration.
// TODO: After dashkit removal, rename `title` to `Shared/UI/Card` to match the new FSD location
// at app/shared/ui/Card, and migrate these stories into BaseCard.stories.tsx.
import type { Meta, StoryObj } from '@storybook-config/types';
import { expect, within } from 'storybook/test';

import {
    BaseCard as Card,
    BaseCardBody as CardContent,
    BaseCardDescription as CardDescription,
    BaseCardFooter as CardFooter,
    BaseCardHeader as CardHeader,
    BaseCardTitle as CardTitle,
} from '../BaseCard';

type CardVariant = NonNullable<React.ComponentProps<typeof Card>['variant']>;

const variantOptions = ['default', 'narrow', 'tight', 'section', 'table'] as const satisfies readonly CardVariant[];

const meta: Meta<typeof Card> = {
    component: Card,
    tags: ['autodocs', 'test'],
    title: 'Components/Shared/Card',
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        ui: 'tw',
        variant: 'default',
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        const card = canvas.getByText('Card Title').closest('div');
        expect(card).toBeInTheDocument();
    },
    render: args => (
        <Card {...args}>
            <CardTitle>Card Title</CardTitle>
            <CardContent>
                <p className="m-0">This is a simple card with some content. You can put any content inside it.</p>
            </CardContent>
        </Card>
    ),
};

export const AllVariants: Story = {
    render: () => {
        const descriptions: Record<CardVariant, string> = {
            default: 'Standard padding',
            narrow: 'Compact padding',
            section: 'One rule separates the heading from the data',
            table: 'Column headings supply the rule',
            tight: 'The content sets the padding',
        };
        return (
            <div className="flex w-full max-w-2xl flex-col gap-6">
                {variantOptions.map(variant => (
                    <section key={variant}>
                        <h3 className="section-title mb-3 capitalize">{variant}</h3>
                        <Card variant={variant}>{descriptions[variant]}</Card>
                    </section>
                ))}
            </div>
        );
    },
};

export const CompleteCard: Story = {
    args: {
        ui: 'tw',
        variant: 'default',
    },
    render: args => (
        <Card {...args} className="w-full max-w-md">
            <CardHeader>
                <CardTitle>Complete Card Example</CardTitle>
                <CardDescription>This card demonstrates all available sub-components working together.</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="mb-4">
                    This is the main content area of the card. You can place any content here, including forms, lists,
                    images, or other components.
                </p>
                <ul className="list-inside list-disc space-y-2">
                    <li>CardHeader - Contains title and description</li>
                    <li>CardTitle - Main heading</li>
                    <li>CardDescription - Supporting text</li>
                    <li>CardContent - Main content area</li>
                    <li>CardFooter - Action area</li>
                </ul>
            </CardContent>
            <CardFooter>
                <button className="rounded bg-neutral-800 px-3 py-1 text-white hover:bg-neutral-700">
                    Action Button
                </button>
            </CardFooter>
        </Card>
    ),
};
