'use client';

import { CollapsibleSection } from '@components/shared/ui/collapsible-section';
import { StatsNotReady } from '@components/StatsNotReady';
import { ClusterStatsStatus, usePerformanceInfo } from '@providers/stats/solanaClusterStats';
import type { PerformanceInfo } from '@providers/stats/solanaPerformanceInfo';
import { getOwn } from '@shared/lib/object';
import { BarElement, CategoryScale, Chart, type ChartData, type ChartOptions, LinearScale, Tooltip } from 'chart.js';
import React from 'react';
import { Bar } from 'react-chartjs-2';

import { Button } from '@/app/components/shared/ui/button';
import { ExternalLink } from '@/app/components/shared/ui/external-link';
import { KeyValue, TextValue } from '@/app/shared/ui/key-value';
import type { Palette } from '@/app/styles/palette';
import { usePalette } from '@/app/styles/use-palette';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

type Series = 'short' | 'medium' | 'long';
type SetSeries = (series: Series) => void;
const SERIES: Series[] = ['short', 'medium', 'long'];
// Wider than KeyValue's default: this card and Live Cluster Stats share a row at half the page width each,
// where the default 20% wraps "Transactions per second" onto three lines. Both cards use it, so their
// value columns line up.
export const STATS_ROW = { className: '!px-0', labelWidth: 'w-2/5' };
// The stats provider keeps the 30 latest bars of each series: one-minute samples as they come, then averaged by 4 and
// by 12. So 30 bars of `minutesPerBar` span exactly the `interval` on the button.
const BAR_COUNT = 30;
const SERIES_INFO = {
    long: { interval: '6h', minutesPerBar: 12 },
    medium: { interval: '2h', minutesPerBar: 4 },
    short: { interval: '30m', minutesPerBar: 1 },
};
// Narrow charts skip alternate time labels so longer ticks like "1h 40m" stay legible.
const BARS_PER_TICK = 5;
// The space between bars, drawn as a transparent right border: each bar fills its whole slot, so the first one starts
// at the canvas edge, in line with the text above and below the chart.
const BAR_GAP = 2;

export function LiveTransactionStatsCard() {
    const [series, setSeries] = React.useState<Series>('short');
    return (
        <CollapsibleSection
            title="Live Transaction Stats"
            collapsible={false}
            fill
            className="flex min-h-[25rem] flex-col md:min-h-[20.5rem]"
        >
            <TpsCardBody series={series} setSeries={setSeries} />
        </CollapsibleSection>
    );
}

function TpsCardBody({ series, setSeries }: { series: Series; setSeries: SetSeries }) {
    const performanceInfo = usePerformanceInfo();

    if (performanceInfo.status !== ClusterStatsStatus.Ready) {
        return <StatsNotReady error={performanceInfo.status === ClusterStatsStatus.Error} />;
    }

    return <TpsBarChart performanceInfo={performanceInfo} series={series} setSeries={setSeries} />;
}

// Chart.js needs the computed pixel size when the canvas resizes.
function tickFont({ chart }: { chart: Chart }) {
    const { fontSize, fontFamily } = getComputedStyle(chart.canvas);
    return { family: fontFamily, size: Number.parseFloat(fontSize) };
}

const TPS_CHART_OPTIONS = (historyMaxTps: number, minutesPerBar: number, palette: Palette): ChartOptions<'bar'> => {
    return {
        animation: false,
        interaction: {
            intersect: false,
            mode: 'index',
        },
        maintainAspectRatio: false,
        plugins: {
            tooltip: {
                enabled: false, // Disable the on-canvas tooltip
                external({ chart, tooltip }) {
                    let panel = document.getElementById('chartjs-tooltip');
                    const point = tooltip.dataPoints[0];
                    if (tooltip.opacity === 0 || point?.raw == null) {
                        if (panel) panel.hidden = true;
                        return;
                    }

                    if (!panel) {
                        panel = document.createElement('div');
                        panel.id = 'chartjs-tooltip';
                        panel.setAttribute('aria-hidden', 'true');
                        document.body.appendChild(panel);
                    }
                    const value = document.createElement('div');
                    value.className = 'value';
                    value.textContent = formatTps(Number(point.raw));
                    const age = document.createElement('div');
                    age.className = 'label';
                    age.textContent = barAge(point.dataIndex, minutesPerBar);
                    panel.replaceChildren(value, age);
                    panel.hidden = false;

                    const bounds = chart.canvas.getBoundingClientRect();
                    const x = bounds.left + tooltip.caretX;
                    const y = bounds.top + tooltip.caretY;
                    const margin = 8;
                    const half = panel.offsetWidth / 2 + margin;
                    const left = Math.max(half, Math.min(x, document.documentElement.clientWidth - half));
                    const above = y - panel.offsetHeight - margin;
                    panel.style.left = `${window.scrollX + left}px`;
                    panel.style.top = `${window.scrollY + (above < margin ? y + margin : above)}px`;
                },
                intersect: false,
            },
        },
        resizeDelay: 0,
        scales: {
            x: {
                alignToPixels: true,
                border: { display: false },
                grid: {
                    display: false,
                },
                ticks: {
                    align: 'inner',
                    autoSkip: false,
                    callback(_value, index) {
                        const step = this.chart.width < 400 ? BARS_PER_TICK * 2 : BARS_PER_TICK;
                        return index === BAR_COUNT - 1 || index % step === 0 ? barTime(index, minutesPerBar) : '';
                    },
                    color: palette.muted,
                    display: true,
                    font: tickFont,
                    maxRotation: 0,
                },
            },
            y: {
                alignToPixels: true,
                border: { display: false },
                grid: {
                    color: palette.divider,
                    drawTicks: false,
                },
                min: 0,
                position: 'right',
                suggestedMax: historyMaxTps,
                ticks: {
                    color: palette.muted,
                    count: 5,
                    display: true,
                    font: tickFont,
                    padding: 8,
                    precision: 0,
                    stepSize: 500,
                },
            },
        },
    };
};

type TpsBarChartProps = {
    performanceInfo: PerformanceInfo;
    series: Series;
    setSeries: SetSeries;
};
function TpsBarChart({ performanceInfo, series, setSeries }: TpsBarChartProps) {
    const palette = usePalette();
    const { perfHistory, avgTps, historyMaxTps } = performanceInfo;
    const averageTps = Math.round(avgTps ?? 0).toLocaleString('en-US');
    const transactionCount = performanceInfo.transactionCount.toLocaleString('en-US');
    const { interval, minutesPerBar } = getOwn(SERIES_INFO, series);
    // A node with less history than the interval returns fewer bars; the empty slots in front keep the axis at the
    // full interval instead of stretching the bars it has across it.
    const seriesData = padStart(getOwn(perfHistory, series), BAR_COUNT);
    const chartOptions = React.useMemo<ChartOptions<'bar'>>(
        () => TPS_CHART_OPTIONS(historyMaxTps, minutesPerBar, palette),
        [historyMaxTps, minutesPerBar, palette],
    );

    // Touch and keyboard range changes can leave the old tooltip on document.body.
    React.useEffect(() => () => document.getElementById('chartjs-tooltip')?.remove(), [series]);

    const chartData: ChartData<'bar'> = {
        datasets: [
            {
                backgroundColor: palette.series,
                barPercentage: 1,
                borderColor: 'transparent',
                borderSkipped: false,
                borderWidth: { bottom: 0, left: 0, right: BAR_GAP, top: 0 },
                categoryPercentage: 1,
                data: seriesData.map(value => value ?? null),
                hoverBackgroundColor: palette.accent,
                hoverBorderColor: 'transparent',
            },
        ],
        labels: seriesData.map((_val, i) => barTime(i, minutesPerBar)),
    };

    return (
        <div className="flex grow flex-col">
            <KeyValue label="Transaction count" {...STATS_ROW}>
                <TextValue mono={false}>{transactionCount}</TextValue>
            </KeyValue>
            <KeyValue label="Transactions per second" {...STATS_ROW} valueClassName="text-accent">
                <TextValue mono={false}>{averageTps}</TextValue>
            </KeyValue>

            <div className="flex grow flex-col gap-3 py-3">
                <div className="flex w-full items-center justify-between gap-3">
                    <span className="text-sm text-outer-space-300">TPS history</span>

                    <div role="group" aria-label="TPS history range" className="flex gap-1.5">
                        {SERIES.map(key => (
                            <Button
                                key={key}
                                variant="outline"
                                className="min-w-10 tabular-nums aria-pressed:border-accent aria-pressed:bg-accent/10 aria-pressed:text-accent aria-pressed:hover:bg-accent/20"
                                size="sm"
                                aria-pressed={series === key}
                                onClick={() => setSeries(key)}
                            >
                                {getOwn(SERIES_INFO, key).interval}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Side by side with Live Cluster Stats, the chart takes whatever height that card leaves, so
                    the cluster card sets the row's height. The canvas is absolute so its size never feeds back
                    into the row; the 120px floor keeps it readable if the cluster card comes up short. */}
                <div id="perf-history" className="relative h-[200px] md:h-auto md:min-h-[120px] md:grow">
                    <Bar
                        aria-label={`TPS history · ${interval}`}
                        className="absolute inset-0 text-xs"
                        data={chartData}
                        options={chartOptions}
                    />
                </div>

                <ol className="sr-only" aria-label={`TPS history · ${interval}`}>
                    {seriesData.map((value, index) => {
                        if (value == null) return null;
                        const age = barAge(index, minutesPerBar);
                        return (
                            <li key={age}>
                                {age}: {formatTps(value)}
                            </li>
                        );
                    })}
                </ol>

                <p className="m-0 text-dk-sm leading-6 text-muted [&_a:hover]:bg-accent/10 [&_a]:inline-block">
                    Confirmation stats on <ExternalLink href="https://www.validators.app">validators.app</ExternalLink>{' '}
                    and <ExternalLink href="https://solscan.io">solscan.io</ExternalLink>
                </p>
            </div>
        </div>
    );
}

/** Missing bars, oldest first, as `undefined` so they render as empty slots rather than zero TPS. */
function padStart<T>(series: T[], length: number): (T | undefined)[] {
    return [...Array<undefined>(Math.max(0, length - series.length)).fill(undefined), ...series.slice(-length)];
}

function formatTps(value: number) {
    return `${value.toLocaleString('en-US')} TPS`;
}

function barAge(index: number, minutesPerBar: number) {
    return `${formatMinutesAgo((BAR_COUNT - index) * minutesPerBar)} ago`;
}

/** A bar's place on the time scale: "now" for the latest, otherwise how long ago it starts. */
function barTime(index: number, minutesPerBar: number) {
    return index === BAR_COUNT - 1 ? 'now' : formatMinutesAgo((BAR_COUNT - index) * minutesPerBar);
}

/** "30m", "2h", "1h 40m": how long ago a time tick is, short enough for six to fit under a half-width chart. */
function formatMinutesAgo(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours === 0) return `${rest}m`;
    return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}
