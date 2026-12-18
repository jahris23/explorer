/** A visual duplicate of the adjacent fraction. The printed figures retain full precision. */
export function CapacityMarks({ value, total }: { value: number | bigint; total: number | bigint }) {
    const share = Number(value) / Number(total);
    if (!Number.isFinite(share) || share < 0 || share > 1) return undefined;

    return (
        <span aria-hidden className="capacity-marks">
            <span data-testid="capacity-fill" className="block h-full bg-accent" style={{ width: `${share * 100}%` }} />
        </span>
    );
}
