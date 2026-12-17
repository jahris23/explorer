import { ClusterStatsStatus } from '@providers/stats/solanaClusterStats';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ChartOptions } from 'chart.js';
import { describe, expect, it, vi } from 'vitest';

const { Bar } = vi.hoisted(() => ({ Bar: vi.fn((_props: unknown) => null) }));
vi.mock('react-chartjs-2', () => ({ Bar }));
vi.mock('@providers/stats/solanaClusterStats', async importOriginal => ({
    ...(await importOriginal<typeof import('@providers/stats/solanaClusterStats')>()),
    usePerformanceInfo: () => ({
        avgTps: 1000,
        historyMaxTps: 2000,
        perfHistory: { long: [], medium: [], short: [null, 0, 1234] },
        status: ClusterStatsStatus.Ready,
        transactionCount: 9007199254740993n,
    }),
}));

import { lightPalette, palette } from '@/app/styles/palette';

import { LiveTransactionStatsCard } from '../LiveTransactionStatsCard';

describe('LiveTransactionStatsCard', () => {
    it('should show the reported count without approximating it', () => {
        render(<LiveTransactionStatsCard />);
        expect(screen.getByText('9,007,199,254,740,993')).toBeVisible();
    });

    it('should label the chart with the selected range', async () => {
        const user = userEvent.setup();
        render(<LiveTransactionStatsCard />);

        expect(screen.getByRole('button', { name: '30m', pressed: true })).toBeVisible();
        const oldTooltip = showTooltip({ dataIndex: 5, raw: 1000 });
        await user.click(screen.getByRole('button', { name: '2h' }));

        expect(oldTooltip).not.toBeInTheDocument();
        expect(textOf(showTooltip({ dataIndex: 5, raw: 1000 }), '.label')).toBe('1h 40m ago');
        expect(screen.getByRole('button', { pressed: true })).toHaveTextContent('2h');
        expect(Bar.mock.calls.at(-1)?.[0]).toMatchObject({ 'aria-label': 'TPS history · 2h' });
    });

    it('should expose only the available samples as text', () => {
        render(<LiveTransactionStatsCard />);

        expect(screen.getByRole('list', { name: 'TPS history · 30m' })).toHaveTextContent('1m ago: 1,234 TPS');
        expect(screen.getByText('2m ago: 0 TPS')).toBeInTheDocument();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('should redraw the selected range when the theme changes', async () => {
        const user = userEvent.setup();
        render(<LiveTransactionStatsCard />);
        await user.click(screen.getByRole('button', { name: '2h' }));

        for (const [theme, colors] of Object.entries({ dark: palette, light: lightPalette })) {
            document.documentElement.dataset['theme'] = theme;
            await waitFor(() =>
                expect(Bar.mock.calls.at(-1)?.[0]).toMatchObject({
                    'aria-label': 'TPS history · 2h',
                    data: { datasets: [{ backgroundColor: colors.series }] },
                }),
            );
        }
        delete document.documentElement.dataset['theme'];
    });

    it('should show the TPS of the hovered bar and its age', () => {
        render(<LiveTransactionStatsCard />);

        const tooltip = showTooltip({ dataIndex: 27, raw: 1234 });

        expect(textOf(tooltip, '.value')).toBe('1,234 TPS');
        expect(textOf(tooltip, '.label')).toBe('3m ago');
    });
});

function showTooltip(dataPoint: { dataIndex: number; raw: number }): HTMLElement {
    const props = Bar.mock.calls.at(-1)?.[0] as { options: ChartOptions<'bar'> } | undefined;
    const external = props?.options.plugins?.tooltip?.external;
    if (!external) throw new Error('LiveTransactionStatsCard rendered no chart with an external tooltip');

    const invoke = external as unknown as (args: { chart: unknown; tooltip: unknown }) => void;
    invoke({
        chart: { canvas: { getBoundingClientRect: () => new DOMRect() } },
        tooltip: { body: [{}], caretX: 0, caretY: 0, dataPoints: [dataPoint], opacity: 1 },
    });

    // eslint-disable-next-line testing-library/no-node-access -- imperative Chart.js DOM, not a render
    const tooltip = document.getElementById('chartjs-tooltip');
    if (!tooltip) throw new Error('External tooltip handler created no element');
    return tooltip;
}

function textOf(tooltip: HTMLElement, selector: string): string | undefined {
    return tooltip.querySelector(selector)?.textContent ?? undefined;
}
