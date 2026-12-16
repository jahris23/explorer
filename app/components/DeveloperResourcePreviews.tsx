import { getOwn } from '@shared/lib/object';

// The five 64 × 48 tiles share one sprite. Render at exactly twice the pixel size to keep the edges sharp.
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
        <div aria-hidden className="grid h-full w-full place-items-center bg-dark-background">
            <div
                className="h-24 w-32 bg-[url('/img/resources.png')] bg-[length:500%_100%] bg-no-repeat [image-rendering:pixelated]"
                style={{ backgroundPositionX: getOwn(POSITIONS, name) }}
            />
        </div>
    );
}
