'use client';

import { CollapsibleSection } from '@components/shared/ui/collapsible-section';
import { StatsNotReady } from '@components/StatsNotReady';
import { ClusterStatsStatus, PERF_UPDATE_SEC, usePerformanceInfo } from '@providers/stats/solanaClusterStats';
import type { PerformanceInfo } from '@providers/stats/solanaPerformanceInfo';
import { getOwn } from '@shared/lib/object';
import {
    BarElement,
    CategoryScale,
    Chart,
    type ChartData,
    type ChartOptions,
    LinearScale,
    type Plugin,
    Tooltip,
} from 'chart.js';
import { renderText } from 'chart.js/helpers';
import React from 'react';
import { Bar } from 'react-chartjs-2';
import CountUp from 'react-countup';

import { Button } from '@/app/components/shared/ui/button';
import { ExternalLink } from '@/app/components/shared/ui/external-link';
import { useReducedMotion } from '@/app/shared/lib/use-reduced-motion';
import { KeyValue, TextValue } from '@/app/shared/ui/key-value';
import { ROW_INSET } from '@/app/shared/ui/spacing';
import type { Palette } from '@/app/styles/palette';
import { currentPalette, usePalette } from '@/app/styles/use-palette';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

type Series = 'short' | 'medium' | 'long';
type SetSeries = (series: Series) => void;
const SERIES: Series[] = ['short', 'medium', 'long'];
// Wider than KeyValue's default: this card and Live Cluster Stats share a row at half the page width each,
// where the default 20% wraps "Transactions per second (TPS)" onto three lines. Both cards use it, so their
// value columns line up.
export const STATS_LABEL_WIDTH = 'w-2/5';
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
    return { size: Number.parseFloat(getComputedStyle(chart.canvas).fontSize) };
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
                // No side padding: Chart.js would size it from the outermost labels and move the first bar off the edge.
                // `TIME_SCALE_PLUGIN` starts the first label at the edge instead; the last one stays centred, with room
                // to spare under the TPS scale.
                afterFit: scale => {
                    scale.paddingLeft = 0;
                    scale.paddingRight = 0;
                },
                border: { display: false },
                grid: {
                    display: false,
                },
                ticks: {
                    autoSkip: false,
                    // The hovered bar's own time is drawn over these by `TIME_SCALE_PLUGIN`.
                    callback(_value, index) {
                        const step = this.chart.width < 340 ? BARS_PER_TICK * 2 : BARS_PER_TICK;
                        return index === BAR_COUNT - 1 || index % step === 0 ? barTime(index, minutesPerBar) : '';
                    },
                    color: palette.muted,
                    display: true,
                    font: tickFont,
                    maxRotation: 0,
                },
            },
            y: {
                border: { display: false },
                grid: {
                    color: palette.divider,
                    tickColor: 'transparent',
                },
                min: 0,
                position: 'right',
                suggestedMax: historyMaxTps,
                ticks: {
                    color: palette.muted,
                    count: 5,
                    display: true,
                    font: tickFont,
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
    const averageTps = Math.round(avgTps != null ? avgTps : 0.0).toLocaleString('en-US');
    const transactionCount = <AnimatedTransactionCount info={performanceInfo} />;
    const { interval, minutesPerBar } = getOwn(SERIES_INFO, series);
    // A node with less history than the interval returns fewer bars; the empty slots in front keep the axis at the
    // full interval instead of stretching the bars it has across it.
    const seriesData = padStart(getOwn(perfHistory, series), BAR_COUNT);
    const chartOptions = React.useMemo<ChartOptions<'bar'>>(
        () => TPS_CHART_OPTIONS(historyMaxTps, minutesPerBar, palette),
        [historyMaxTps, minutesPerBar, palette],
    );

    // The external tooltip div is appended to document.body, outside React; without mouseout (e.g. keyboard
    // navigation) it would otherwise linger after the chart unmounts.
    React.useEffect(() => () => document.getElementById('chartjs-tooltip')?.remove(), []);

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
                hoverBackgroundColor: palette.hover,
                hoverBorderColor: 'transparent',
            },
        ],
        // Each bar's place on the time scale; `TIME_SCALE_PLUGIN` shows it under the hovered bar.
        labels: seriesData.map((_val, i) => barTime(i, minutesPerBar)),
    };

    return (
        <div className="flex grow flex-col">
            <KeyValue label="Transaction count" labelWidth={STATS_LABEL_WIDTH}>
                <TextValue mono={false}>{transactionCount}</TextValue>
            </KeyValue>
            <KeyValue label="Transactions per second (TPS)" labelWidth={STATS_LABEL_WIDTH} valueClassName="text-accent">
                <TextValue mono={false}>{averageTps}</TextValue>
            </KeyValue>

            <div className={`flex grow flex-col gap-3 py-3 ${ROW_INSET}`}>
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
                        plugins={[TIME_SCALE_PLUGIN]}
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

                <p className="m-0 text-sm text-outer-space-300">
                    Transaction confirmation stats are available on{' '}
                    <ExternalLink href="https://www.validators.app">validators.app</ExternalLink> and{' '}
                    <ExternalLink href="https://solscan.io">solscan.io</ExternalLink>
                </p>
            </div>
        </div>
    );
}

function AnimatedTransactionCount({ info }: { info: PerformanceInfo }) {
    const reducedMotion = useReducedMotion();
    const txCountRef = React.useRef(0);
    const countUpRef = React.useRef({ lastUpdate: 0, period: 0, start: 0 });
    const countUp = countUpRef.current;

    const { transactionCount, avgTps } = info;
    const txCount = Number(transactionCount);

    // Skip the running count-up animation under reduced motion — render the settled value directly.
    if (reducedMotion) return <>{txCount.toLocaleString('en-US')}</>;

    // Track last tx count to reset count up options
    if (txCount !== txCountRef.current) {
        if (countUp.lastUpdate > 0) {
            // Since we overshoot below, calculate the elapsed value
            // and start from there.
            const elapsed = Date.now() - countUp.lastUpdate;
            const elapsedPeriods = elapsed / (PERF_UPDATE_SEC * 1000);
            countUp.start = Math.floor(countUp.start + elapsedPeriods * countUp.period);

            // if counter gets ahead of actual count, just hold for a bit
            // until txCount catches up (this will sometimes happen when a tab is
            // sent to the background and/or connection drops)
            countUp.period = Math.max(txCount - countUp.start, 1);
        } else {
            // Since this is the first tx count value, estimate the previous
            // tx count in order to have a starting point for our animation
            countUp.period = PERF_UPDATE_SEC * (avgTps != null ? avgTps : 0.0);
            countUp.start = txCount - countUp.period;
        }
        countUp.lastUpdate = Date.now();
        txCountRef.current = txCount;
    }

    // Overshoot the target tx count in case the next update is delayed
    const COUNT_PERIODS = 3;
    const countUpEnd = countUp.start + COUNT_PERIODS * countUp.period;
    return (
        <CountUp
            start={countUp.start}
            end={countUpEnd}
            duration={PERF_UPDATE_SEC * COUNT_PERIODS}
            delay={0}
            useEasing={false}
            preserveValue={true}
            separator=","
        />
    );
}

/** Missing bars, oldest first, as `undefined` so they render as empty slots rather than zero TPS. */
function padStart<T>(series: T[], length: number): (T | undefined)[] {
    return [...Array<undefined>(Math.max(0, length - series.length)).fill(undefined), ...series.slice(-length)];
}

/**
 * Two touches to the time scale Chart.js cannot express per label.
 *
 * 1. The first label starts at the first bar's left edge, in line with the text above and below the chart; centred
 *    under a bar at the canvas edge it would be cut.
 * 2. The hovered bar's time is written under it over the regular ticks: the labels it covers are cleared
 *    first, and the canvas is transparent, so the card shows through instead of a painted patch. The ticks themselves
 *    never change, so neither does the layout.
 */
const TIME_SCALE_PLUGIN: Plugin<'bar'> = {
    afterDraw(chart) {
        const index = chart.getActiveElements()[0]?.index;
        const scale = chart.scales['x'];
        const text = index === undefined ? undefined : chart.data.labels?.at(index);
        const item = index === undefined ? undefined : scale?.getLabelItems().at(index);
        if (!scale || !item || typeof text !== 'string') return;

        const { ctx } = chart;
        ctx.save();
        ctx.font = item.font.string;
        const textWidth = ctx.measureText(text).width;
        const [x] = item.options.translation ?? [0, 0];
        const { textAlign } = item.options;
        const textLeft = textAlign === 'left' ? x : textAlign === 'right' ? x - textWidth : x - textWidth / 2;
        // Kept whole on the canvas: under a bar at either edge the time would otherwise be cut.
        const left = Math.min(Math.max(textLeft, 0), chart.width - textWidth);
        const [, y] = item.options.translation ?? [0, 0];
        ctx.clearRect(left - HOVERED_TIME_GAP, scale.top, textWidth + 2 * HOVERED_TIME_GAP, scale.height);
        renderText(ctx, text, 0, item.textOffset, item.font, {
            ...item.options,
            color: currentPalette().text,
            textAlign: 'left',
            translation: [left, y],
        });
        ctx.restore();
    },
    // The scale draws from the label items it caches, so moving the first one here moves the drawn label.
    beforeDraw(chart) {
        const scale = chart.scales['x'];
        const first = scale?.getLabelItems()[0];
        if (!scale || !first) return;
        const [, y] = first.options.translation ?? [0, 0];
        first.options.translation = [scale.left, y];
        first.options.textAlign = 'left';
    },
    id: 'timeScale',
};

// Clear space either side of the hovered time, so a covered tick never shows a sliver against it.
const HOVERED_TIME_GAP = 4;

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
