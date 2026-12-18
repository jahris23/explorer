import { useClusterPath } from '@utils/url';
import Link from 'next/link';

import { Copyable } from './Copyable';

type Props = {
    epoch: number | bigint;
    link?: boolean;
};
export function Epoch({ epoch, link }: Props) {
    const epochPath = useClusterPath({ pathname: `/epoch/${epoch}` });
    return (
        <span className="font-mono">
            {link ? (
                <Copyable text={epoch.toString()} noun="epoch">
                    <Link
                        className="inline-block min-w-6 rounded-sm leading-6 text-dk-info hover:bg-dk-info/10"
                        href={epochPath}
                    >
                        {epoch.toLocaleString('en-US')}
                    </Link>
                </Copyable>
            ) : (
                epoch.toLocaleString('en-US')
            )}
        </span>
    );
}
