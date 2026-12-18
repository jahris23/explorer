import { cn } from '@components/shared/utils';

type OverlayProps = {
    show: boolean;
};

export function Overlay({ show }: OverlayProps) {
    return (
        <div
            className={cn(
                'fixed left-0 top-0 z-[1050] h-screen w-screen bg-dk-black motion-safe:transition-opacity motion-safe:duration-150 motion-safe:ease-out',
                show ? 'pointer-events-auto opacity-50' : 'pointer-events-none opacity-0',
            )}
        ></div>
    );
}
