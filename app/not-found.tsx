'use client';

import { useClusterPath } from '@utils/url';
import Link from 'next/link';
import { ArrowLeft } from 'react-feather';

import { PageHeader, PageLayout } from '@/app/shared/ui/page-layout';

export default function NotFoundPage() {
    const home = useClusterPath({ pathname: '/' });
    return (
        <PageLayout>
            <PageHeader eyebrow={<MissingPageCode />} title="Page not found">
                <p className="m-0 max-w-prose text-pretty text-muted">
                    Check the URL or search for a slot, transaction signature or account address.
                </p>
            </PageHeader>
            <Link
                href={home}
                className="group inline-flex min-h-9 w-fit items-center gap-2 text-accent underline underline-offset-4"
            >
                <ArrowLeft
                    aria-hidden
                    size={16}
                    className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
                />
                Back to Explorer
            </Link>
        </PageLayout>
    );
}

function MissingPageCode() {
    return (
        <svg
            role="img"
            aria-label="404"
            viewBox="0 0 42 17"
            shapeRendering="crispEdges"
            className="mb-5 block w-40 text-white md:w-60"
        >
            <defs>
                <path id="four" d="M4 0h4v8h2v3H8v3H5v-3H0V6h1V4h1V2h2zM5 4H4v2H3v2h2z" fillRule="evenodd" />
                <g id="digits">
                    <use href="#four" />
                    <path
                        fillRule="evenodd"
                        d="M16 0h6v1h2v2h1v8h-1v2h-2v1h-6v-1h-2v-2h-1V3h1V1h2zM17 3v1h-1v6h1v1h4v-1h1V4h-1V3z"
                    />
                    <use href="#four" x="28" />
                </g>
            </defs>
            <use href="#digits" x="3" y="3" fill="currentColor" opacity=".22" />
            <use href="#digits" x="2" y="2" fill="currentColor" opacity=".4" />
            <use href="#digits" x="1" y="1" fill="currentColor" opacity=".6" />
            <use href="#digits" fill="currentColor" />
        </svg>
    );
}
