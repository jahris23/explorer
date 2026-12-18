import { useClusterPath } from '@utils/url';
import Link from 'next/link';

import { Copyable } from './Copyable';

type Props = {
    slot: number | bigint;
    link?: boolean;
};
export function Slot({ slot, link }: Props) {
    const slotPath = useClusterPath({ pathname: `/block/${slot}` });
    return (
        <span className="font-mono">
            {link ? (
                <Copyable text={slot.toString()} noun="slot">
                    <Link
                        className="inline-block min-w-6 rounded-sm leading-6 text-dk-info hover:bg-dk-info/10"
                        href={slotPath}
                    >
                        {slot.toLocaleString('en-US')}
                    </Link>
                </Copyable>
            ) : (
                slot.toLocaleString('en-US')
            )}
        </span>
    );
}
