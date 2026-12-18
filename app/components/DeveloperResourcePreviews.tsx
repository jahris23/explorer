import { cn } from '@components/shared/utils';
import { getOwn } from '@shared/lib/object';

const POSITIONS = {
    coreConcepts: '25%',
    developerTools: '50%',
    jobs: '100%',
    quickStart: '75%',
    transactions: '0%',
};

export type ResourcePreviewName = keyof typeof POSITIONS;

export function ResourcePreview({ name }: { name: ResourcePreviewName }) {
    return (
        <span
            aria-hidden
            className="relative flex h-16 w-20 items-center justify-center overflow-hidden motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-visible:-translate-y-1 motion-safe:group-active:translate-y-0 md:h-[5.5rem] md:w-28"
        >
            <span
                className={cn(
                    "h-[72px] w-24 shrink-0 bg-[url('/img/resources.png')] bg-[length:500%_100%] bg-no-repeat [image-rendering:pixelated] md:h-24 md:w-32 [[data-theme=light]_&]:brightness-75",
                    name === 'jobs' && '-translate-y-1.5 md:-translate-y-2',
                )}
                style={{ backgroundPositionX: getOwn(POSITIONS, name) }}
            />
            <svg
                className="absolute bottom-1 left-1 size-4 md:left-2 md:size-5"
                viewBox="0 0 10 10"
                shapeRendering="crispEdges"
            >
                <path fill="#fff" stroke="#171717" d="M.5.5h9v9h-9z" />
                <path fill="#171717" d="M3 2h5v5H7V5H6v1H5v1H4v1H2V6h1V5h1V4h1V3H3z" />
            </svg>
        </span>
    );
}
