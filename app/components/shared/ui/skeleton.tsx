// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import { cn } from '../utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn('max-w-full rounded-sm bg-outer-space-800 motion-safe:animate-pulse', className)}
            {...props}
        />
    );
}

export { Skeleton };
