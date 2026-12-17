import './styles/styles.css';

import { Footer } from '@components/Footer';
import { MessageBanner } from '@components/MessageBanner';
import { Navbar } from '@components/Navbar';
import { LoadingShell } from '@components/navbar/shared';
import { themeScript } from '@components/navbar/theme';
import { Toaster } from '@components/shared/ui/sonner/toaster';
import { ClusterModal, PendingCustomUrlConsent } from '@features/cluster-switcher';
import { ClusterProvider } from '@providers/cluster';
import { ScrollAnchorProvider } from '@providers/scroll-anchor';
import { EXPLORER_BASE_URL, isEnvEnabled } from '@utils/env';
import { BotIdClient } from 'botid/client';
import type { Viewport } from 'next';
import type { Metadata } from 'next/types';
import { Suspense } from 'react';

import { SearchBar } from '@/app/components/SearchBarLoader';
import { CookieConsent } from '@/app/features/cookie';
import { VisibilityProvider } from '@/app/shared/lib/visibility';
import { rubikFont } from '@/app/styles';
import { botIdProtectedRoutes } from '@/config/botid-middleware.mjs';

export const metadata: Metadata = {
    alternates: { canonical: './' },
    description: 'Inspect transactions, accounts, blocks, and more on the Solana blockchain',
    manifest: '/manifest.json',
    metadataBase: new URL(EXPLORER_BASE_URL),
    title: 'Explorer | Solana',
};

export const viewport: Viewport = {
    initialScale: 1,
    width: 'device-width',
};

export default function RootLayout({ analytics, children }: { analytics: React.ReactNode; children: React.ReactNode }) {
    return (
        <html
            lang="en"
            data-theme="light"
            suppressHydrationWarning
            data-scroll-behavior="smooth"
            className={`${rubikFont.variable}`}
        >
            <head>
                <script>{themeScript}</script>
                <link rel="icon" href="/favicon.ico" sizes="any" />
                <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
                <link rel="icon" href="/favicon.png" type="image/png" sizes="96x96" />
                <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
                <BotIdClient
                    protect={isEnvEnabled(process.env.NEXT_PUBLIC_BOTID_ENABLED) ? botIdProtectedRoutes : []}
                />
            </head>
            {/* suppressHydrationWarning: browser extensions (e.g. wallet adapters, password managers) may inject attributes onto <body>, causing a mismatch */}
            <body suppressHydrationWarning>
                <Suspense fallback={<LoadingShell />}>
                    <ScrollAnchorProvider>
                        <ClusterProvider>
                            <VisibilityProvider>
                                <ClusterModal />
                                <PendingCustomUrlConsent />
                                <div className="flex min-h-screen flex-col">
                                    <div className="min-w-[292px] flex-1 overflow-x-clip pb-6">
                                        <a
                                            href="#main"
                                            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-dark-background focus:p-3 focus:text-accent"
                                        >
                                            Skip to content
                                        </a>
                                        <Navbar>
                                            <SearchBar />
                                        </Navbar>
                                        <MessageBanner />
                                        <main
                                            id="main"
                                            tabIndex={-1}
                                            className="has-[[role=status]_.spinner-grow]:min-h-screen"
                                        >
                                            {children}
                                        </main>
                                    </div>
                                    <Footer />
                                </div>
                                <Toaster position="bottom-center" toastOptions={{ duration: 5_000 }} />
                            </VisibilityProvider>
                        </ClusterProvider>
                    </ScrollAnchorProvider>
                </Suspense>
                {analytics}
                <CookieConsent />
            </body>
        </html>
    );
}
