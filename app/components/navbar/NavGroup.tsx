'use client';

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@components/shared/ui/dropdown-menu';
import { cn } from '@components/shared/utils';
import Link from 'next/link';
import { Menu, Moon, Sun } from 'react-feather';

import { ExternalLink } from '@/app/components/shared/ui/external-link';

import {
    EXPLORER_REPO_URL,
    FILLED_CONTROL_CLASSES,
    FOCUS_RULE_CLASSES,
    GitHubMark,
    type NavRoute,
    OUTLINED_CONTROL_CLASSES,
} from './shared';
import { toggleTheme } from './theme';

function ThemeAction() {
    return (
        <>
            <span className="flex items-center gap-2 [[data-theme=dark]_&]:hidden">
                <Moon size="1.0625rem" aria-hidden />
                <span className="lg:sr-only">Switch to dark theme</span>
            </span>
            <span className="hidden items-center gap-2 [[data-theme=dark]_&]:flex">
                <Sun size="1.0625rem" aria-hidden />
                <span className="lg:sr-only">Switch to light theme</span>
            </span>
        </>
    );
}

/** The destinations as plain text links, with the repo glyph after them. Shown in the wide bar. */
export function NavLinks({ className, routes }: { className?: string; routes: NavRoute[] }) {
    return (
        <ul className={cn('m-0 flex list-none items-center gap-1 p-0', className)}>
            {routes.map(route => (
                <li key={route.id}>
                    <Link
                        href={route.href}
                        aria-current={route.active ? 'page' : undefined}
                        className={cn(
                            'nav-marker flex h-10 items-center whitespace-nowrap px-2 text-sm',
                            route.active ? 'text-white' : 'text-outer-space-300 hover:text-white',
                        )}
                    >
                        {route.label}
                    </Link>
                </li>
            ))}
            <li>
                <ExternalLink
                    aria-label="Explorer repo"
                    href={EXPLORER_REPO_URL}
                    className="flex size-9 items-center justify-center rounded-md text-muted transition-colors hover:bg-heavy-metal-800 hover:text-white"
                >
                    <GitHubMark className="size-[1.125rem]" />
                </ExternalLink>
            </li>
            <li>
                <button
                    type="button"
                    title="Switch theme"
                    onClick={toggleTheme}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted hover:bg-heavy-metal-800 hover:text-white motion-safe:[&_svg]:transition-transform motion-safe:hover:[&_svg]:-rotate-12"
                >
                    <ThemeAction />
                </button>
            </li>
        </ul>
    );
}

export function NavMenu({
    className,
    filled,
    onOpenChange,
    open,
    routes,
}: {
    className?: string;
    filled?: boolean;
    onOpenChange?: (open: boolean) => void;
    open?: boolean;
    routes: NavRoute[];
}) {
    return (
        <DropdownMenu
            modal={false}
            {...(open !== undefined && { open })}
            {...(onOpenChange !== undefined && { onOpenChange })}
        >
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Open navigation"
                    className={cn(
                        filled ? FILLED_CONTROL_CLASSES : OUTLINED_CONTROL_CLASSES,
                        filled ? FOCUS_RULE_CLASSES : 'data-[state=open]:border-outer-space-500',
                        className,
                    )}
                >
                    <Menu size={18} aria-hidden />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={4} className="w-56 p-1.5">
                {routes.map(route => (
                    <DropdownMenuItem key={route.id} asChild>
                        <Link
                            href={route.href}
                            aria-current={route.active ? 'page' : undefined}
                            onClick={() => onOpenChange?.(false)}
                            className={cn(
                                'cursor-pointer px-3 py-2 no-underline',
                                route.active ? 'text-white' : 'text-outer-space-300',
                            )}
                        >
                            {route.label}
                            {route.active && (
                                <span aria-hidden className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />
                            )}
                        </Link>
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={toggleTheme} className="cursor-pointer px-3 py-2 text-outer-space-300">
                    <ThemeAction />
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <ExternalLink
                        href={EXPLORER_REPO_URL}
                        onClick={() => onOpenChange?.(false)}
                        className="flex cursor-pointer items-center gap-2 px-3 py-2 text-outer-space-300 no-underline"
                    >
                        <GitHubMark className="h-4 w-4" />
                        Explorer repo
                    </ExternalLink>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
