import { CollapsibleCard } from '@components/shared/ui/collapsible-card';
import getInstructionCardScrollAnchorId from '@utils/get-instruction-card-scroll-anchor-id';
import { BarElement, CategoryScale, Chart, type ChartData, type ChartOptions, LinearScale, Tooltip } from 'chart.js';
import { useEffect, useMemo, useRef } from 'react';
import { Bar } from 'react-chartjs-2';

import { Logger } from '@/app/shared/lib/logger';
import { baseCardVariants, CardBody } from '@/app/shared/ui/Card';
import { categoryColors } from '@/app/styles/palette';
import { usePalette } from '@/app/styles/use-palette';

import { formatTooltipTitle, toInstructionCUDisplay } from '../lib/instruction-display';
import type { InstructionCUData } from '../lib/types';

Chart.register(BarElement, CategoryScale, LinearScale, Tooltip);

// Every mounted card shares one tooltip element, looked up by this id from four places: the Chart.js
// external handler that creates and fills it, and the scroll/unmount cleanup that hides and removes it.
const TOOLTIP_ELEMENT_ID = 'cu-chartjs-tooltip';

/**
 * The chart dataset, widened with the finished strings the tooltip renders. Chart.js carries these
 * through untouched; `toInstructionCUDisplay` is the only place that derives them, so the tooltip never
 * recomputes a CU figure the legend already worked out.
 */
type ExtendedBarDataset = ChartData<'bar'>['datasets'][number] & {
    // Chart.js types its own `label` as optional. Required here because `toInstructionCUDisplay` always
    // produces one, so the tooltip needs no empty-title branch.
    label: string;
    displayValue: string;
    programName?: string | undefined;
};

function useCUTooltipCleanup() {
    useEffect(() => {
        const hideTooltip = () => {
            const tooltipEl = document.getElementById(TOOLTIP_ELEMENT_ID);
            if (tooltipEl) tooltipEl.style.opacity = '0';
        };
        window.addEventListener('scroll', hideTooltip, true);
        return () => {
            window.removeEventListener('scroll', hideTooltip, true);
            const tooltipEl = document.getElementById(TOOLTIP_ELEMENT_ID);
            if (tooltipEl) tooltipEl.remove();
        };
    }, []);
}

function useCUProfileChartOptions(totalCU: number): ChartOptions<'bar'> {
    const posRef = useRef({ x: 0, y: 0 });

    return useMemo<ChartOptions<'bar'>>(
        () => ({
            animation: false,
            indexAxis: 'y',
            interaction: {
                intersect: false,
                mode: 'point',
            },
            layout: {
                padding: 0,
            },
            maintainAspectRatio: false,
            onHover: (event, activeElements) => {
                const canvas = event.native?.target as HTMLElement;
                if (canvas) {
                    canvas.style.cursor = activeElements.length > 0 ? 'pointer' : 'default';
                }
                // Capture pointer position — supports both mouse and touch events
                if (event.native) {
                    const nativeEvent = event.native as MouseEvent | TouchEvent;
                    const touch = 'touches' in nativeEvent ? nativeEvent.touches[0] : undefined;
                    if (touch) {
                        posRef.current.x = touch.clientX;
                        posRef.current.y = touch.clientY;
                    } else {
                        posRef.current.x = (nativeEvent as MouseEvent).clientX;
                        posRef.current.y = (nativeEvent as MouseEvent).clientY;
                    }
                }
            },
            plugins: {
                legend: {
                    display: false,
                },
                tooltip: {
                    enabled: false,
                    external(context) {
                        let tooltipEl = document.getElementById(TOOLTIP_ELEMENT_ID);

                        if (!tooltipEl) {
                            tooltipEl = document.createElement('div');
                            tooltipEl.id = TOOLTIP_ELEMENT_ID;
                            tooltipEl.append(createDiv('', 'content'));
                            document.body.appendChild(tooltipEl);
                        }

                        const tooltipModel = context.tooltip;
                        if (tooltipModel.opacity === 0) {
                            tooltipEl.style.opacity = '0';
                            return;
                        }

                        if (tooltipModel.body) {
                            const dataPoint = tooltipModel.dataPoints[0];
                            if (!dataPoint) {
                                tooltipEl.style.opacity = '0';
                                return;
                            }
                            const color = dataPoint.dataset.backgroundColor;
                            const dataset = dataPoint.dataset as ExtendedBarDataset;

                            const title = formatTooltipTitle({
                                label: dataset.label,
                                programName: dataset.programName,
                            });

                            const tooltipContent = tooltipEl.querySelector('div');
                            if (!tooltipContent) {
                                // The content node is created with the tooltip element and never removed
                                // on its own, so a miss means something else owns this id. Returning
                                // without hiding would leave the previous instruction's figures on screen.
                                Logger.warn('[compute-unit] CU tooltip element is missing its content node', {
                                    id: TOOLTIP_ELEMENT_ID,
                                });
                                tooltipEl.style.opacity = '0';
                                return;
                            }

                            const swatchEl = createDiv(
                                'width: 12px; height: 12px; border-radius: 2px; flex-shrink: 0; margin-top: 3px;',
                                'cu-tooltip-swatch',
                            );
                            swatchEl.style.backgroundColor = String(color);
                            // An IDL-derived name has no length limit. `overflow-wrap: anywhere` on the
                            // title wraps it, and `max-width` on the outer div is what keeps the wrapped
                            // tooltip from stretching off-screen — neither works without the other.
                            const titleEl = createDiv(
                                'color: var(--foreground); font-size: 14px; font-weight: 600; overflow-wrap: anywhere;',
                                'cu-tooltip-title',
                            );
                            titleEl.textContent = title;
                            const headerEl = createDiv(
                                'display: flex; align-items: flex-start; gap: 8px; margin-bottom: 6px;',
                            );
                            headerEl.append(swatchEl, titleEl);
                            const cuEl = createDiv(
                                'color: var(--foreground); font-size: 13px; padding-left: 20px;',
                                'cu-tooltip-cu',
                            );
                            cuEl.textContent = `${dataset.displayValue} CU consumed`;
                            const cardEl = createDiv(
                                'background: var(--background); border: 1px solid var(--border); border-radius: 4px; padding: 12px 16px; min-width: 180px; max-width: min(320px, calc(100vw - 32px));',
                            );
                            cardEl.append(headerEl, cuEl);
                            tooltipContent.replaceChildren(cardEl);
                        }

                        // Use captured mouse position with edge detection
                        tooltipEl.style.opacity = '1';
                        tooltipEl.style.position = 'fixed';
                        tooltipEl.style.pointerEvents = 'none';
                        tooltipEl.style.zIndex = '9999';

                        const { width: tw = 180, height: th = 70 } = tooltipEl.getBoundingClientRect();
                        const gap = 10;
                        const left = Math.max(
                            0,
                            Math.min(document.documentElement.clientWidth - tw, posRef.current.x - tw / 2),
                        );
                        const top =
                            posRef.current.y - th - gap < 0 ? posRef.current.y + gap : posRef.current.y - th - gap;

                        tooltipEl.style.left = `${left}px`;
                        tooltipEl.style.top = `${top}px`;
                        tooltipEl.style.transform = '';
                    },
                },
            },
            resizeDelay: 0,
            scales: {
                x: {
                    display: false,
                    // A zero maximum collapses the scale when the consumed total is unknown.
                    ...(totalCU > 0 ? { max: totalCU } : {}),
                    stacked: true,
                },
                y: { display: false, stacked: true },
            },
        }),
        [totalCU],
    );
}

function createDiv(cssText: string, className?: string): HTMLDivElement {
    const div = document.createElement('div');
    div.style.cssText = cssText;
    if (className) div.className = className;
    return div;
}

type BaseCUProfilingCardProps = {
    linkInstructions?: boolean;
    instructions: InstructionCUData[];
    unitsConsumed?: number | undefined;
    // When true, render only the chart + legend body — no card chrome, no built-in header — so a
    // caller can supply its own section header (e.g. the inspector's header-outside layout).
    headerless?: boolean;
};

export function BaseCUProfilingCard({
    instructions,
    unitsConsumed,
    headerless = false,
    linkInstructions = false,
}: BaseCUProfilingCardProps) {
    const palette = usePalette();
    const instructionsWithDisplay = useMemo(() => toInstructionCUDisplay(instructions), [instructions]);

    const peak = Math.max(0, ...instructionsWithDisplay.map(item => item.displayCU));
    const peakIndex = peak > 0 ? instructionsWithDisplay.findIndex(item => item.displayCU === peak) : -1;
    const colors = useMemo(() => {
        const categories = categoryColors(palette);
        let category = 0;
        return instructionsWithDisplay.map((_, i) =>
            i === peakIndex ? palette.accent : categories[category++ % categories.length],
        );
    }, [instructionsWithDisplay, palette, peakIndex]);

    const totalDisplayCU = useMemo(
        () => instructionsWithDisplay.reduce((sum, item) => sum + item.displayCU, 0),
        [instructionsWithDisplay],
    );

    useCUTooltipCleanup();

    const chartOptions = useCUProfileChartOptions(Math.max(totalDisplayCU, unitsConsumed ?? 0));

    const chartData: ChartData<'bar'> = useMemo(
        () => ({
            // Annotated so the extra fields the tooltip reads are checked here, at the one place that
            // writes them — a plain object literal would pass them through untyped.
            datasets: instructionsWithDisplay.map<ExtendedBarDataset>((item, i) => ({
                backgroundColor: colors.at(i) ?? palette.muted,
                barThickness: 24,
                // Apply border radius only to the outer edges of the stacked bar
                // round left corners, round right corners
                borderRadius: {
                    bottomLeft: i === 0 ? 4 : 0,
                    bottomRight: i === instructionsWithDisplay.length - 1 ? 4 : 0,
                    topLeft: i === 0 ? 4 : 0,
                    topRight: i === instructionsWithDisplay.length - 1 ? 4 : 0,
                },
                borderSkipped: false,
                borderWidth: 0,
                data: [item.displayCU],
                displayValue: item.displayValue,
                hoverBackgroundColor: colors.at(i) ?? palette.muted,
                label: item.label,
                programName: item.programName,
            })),
            labels: [''],
        }),
        [colors, instructionsWithDisplay, palette.muted],
    );

    if (instructions.length === 0) return undefined;

    const body = (
        <CardBody ui="dashkit" className={headerless ? 'px-3 py-3' : undefined}>
            {Boolean(unitsConsumed) && (
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 tabular-nums">
                    <span>Total: {unitsConsumed?.toLocaleString()} CU</span>
                    {peakIndex >= 0 && instructions.length > 1 && (
                        <span className="text-sm text-accent">
                            Highest reported · #{peakIndex + 1} · {peak.toLocaleString()} CU
                        </span>
                    )}
                </div>
            )}

            <div className="h-8">
                <Bar aria-hidden="true" data={chartData} options={chartOptions} />
            </div>

            <div className="mt-3 flex flex-wrap gap-3 text-xs tabular-nums">
                {instructionsWithDisplay.map((item, i) => (
                    <a
                        key={i}
                        href={linkInstructions ? `#${getInstructionCardScrollAnchorId([i + 1])}` : undefined}
                        className="flex min-h-6 min-w-0 items-baseline gap-2 text-inherit no-underline [&[href]:hover]:underline"
                    >
                        <span
                            className="mt-0.5 size-3 shrink-0 self-start rounded-sm"
                            style={{ backgroundColor: colors.at(i) ?? palette.muted }}
                        />
                        <span className="[overflow-wrap:anywhere]" title={`${item.legendLabel}: ${item.displayValue}`}>
                            {item.legendLabel}: {item.displayValue}
                        </span>
                    </a>
                ))}
            </div>
        </CardBody>
    );

    if (headerless) return body;

    return (
        <CollapsibleCard title="CU profiling" className={baseCardVariants({ ui: 'dashkit' })}>
            {body}
        </CollapsibleCard>
    );
}
