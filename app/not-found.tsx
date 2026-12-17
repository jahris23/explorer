'use client';

import { useClusterPath } from '@utils/url';
import Link from 'next/link';

import { PageHeader, PageLayout } from '@/app/shared/ui/page-layout';

export default function NotFoundPage() {
    const home = useClusterPath({ pathname: '/' });
    return (
        <PageLayout>
            <PageHeader eyebrow="404" title="Page not found">
                <p className="m-0 text-muted">Use the search above to find an address, block or transaction.</p>
            </PageHeader>
            <Link href={home} className="text-accent underline underline-offset-4">
                Back to Explorer
            </Link>
        </PageLayout>
    );
}
