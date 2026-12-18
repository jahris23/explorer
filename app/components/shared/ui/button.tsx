// TODO(fsd): relocate this module to @shared or the appropriate feature/entity layer.
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/app/components/shared/utils';

const buttonBase = [
    'cursor-pointer select-none border-solid',
    'motion-safe:transition-[color,background-color,border-color,scale] motion-safe:duration-100 motion-safe:active:scale-[0.97] motion-safe:active:duration-0',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
];
const buttonVariants = cva(buttonBase, {
    compoundVariants: [
        {
            class: 'gap-2 rounded [&_svg]:size-3',
            size: ['compact', 'default', 'icon', 'icon-sm', 'lg', 'sm'],
            ui: 'tw',
        },
        { class: 'h-6 px-2 text-xs font-normal', size: 'compact', ui: 'tw' },
        { class: 'h-9 px-2 text-xs font-medium', size: 'default', ui: 'tw' },
        { class: 'size-7 text-sm font-medium', size: 'icon', ui: 'tw' },
        { class: 'size-6 text-sm font-medium', size: 'icon-sm', ui: 'tw' },
        { class: 'h-10 px-8 text-sm font-medium', size: 'lg', ui: 'tw' },
        { class: 'h-7 px-2 text-xs font-normal', size: 'sm', ui: 'tw' },
        // Toolbar action row (pairs with variant="quiet"): tighter box than `sm` so a bare
        // label + icon sits close to its neighbours without a fill to separate them.
        { class: 'h-7 gap-1.5 rounded px-0 text-sm font-normal [&_svg]:size-4', size: 'toolbar', ui: 'tw' },
        // Text-height control inside a table row or a line of text (e.g. a size or a retry in a list row).
        { class: 'h-auto gap-2 rounded px-0 py-0 text-sm font-medium [&_svg]:size-3.5', size: 'inline', ui: 'tw' },
        // Tall icon-over-label action tile (e.g. slideover footer actions).
        { class: 'h-16 flex-col gap-1 rounded-lg px-2 text-xs font-medium [&_svg]:size-4', size: 'tile', ui: 'tw' },
        { class: 'border-0 bg-accent text-gray-900 hover:bg-accent/90', ui: 'tw', variant: 'accent' },
        {
            class: 'border border-outer-space-800 bg-outer-space-900 text-neutral-200 rounded-sm leading-none',
            ui: 'tw',
            variant: 'compact',
        },
        {
            class: 'border bg-heavy-metal-800 hover:bg-neutral-800',
            ui: 'tw',
            variant: 'default',
        },
        // Border colour owned by the active toggle so only one colour is ever applied (no `!important`).
        { active: false, class: 'border-neutral-700 text-dark-foreground', ui: 'tw', variant: 'default' },
        { active: true, class: 'border-accent text-accent', ui: 'tw', variant: 'default' },
        {
            // border-0 (here and below): UA buttons carry a 2px border and @tailwind base is skipped
            class: 'border-0 bg-dk-danger text-neutral-950 hover:bg-dk-danger/90',
            ui: 'tw',
            variant: 'destructive',
        },
        {
            class: 'border-0 bg-transparent text-neutral-50 hover:bg-neutral-800 hover:text-neutral-50',
            ui: 'tw',
            variant: 'ghost',
        },
        { class: 'border-0 bg-transparent text-link underline-offset-4 hover:underline', ui: 'tw', variant: 'link' },
        {
            class: 'border border-outer-space-700 bg-transparent text-dark-foreground hover:border-neutral-500 hover:bg-heavy-metal-800 active:bg-neutral-800 data-[state=open]:border-accent data-[state=open]:bg-heavy-metal-800',
            ui: 'tw',
            variant: 'outline',
        },
        {
            class: 'border-0 bg-transparent text-neutral-400 hover:text-white data-[state=open]:text-white',
            ui: 'tw',
            variant: 'quiet',
        },
        {
            class: 'border-0 bg-neutral-100 text-neutral-900 hover:bg-neutral-100/80',
            ui: 'tw',
            variant: 'secondary',
        },

        // Size modifiers — each owns padding, font-size, line-height, and radius outright.
        {
            class: 'px-3 py-2 text-[0.9375rem] leading-[1.5] rounded-[0.375rem]',
            size: 'default',
            ui: 'dashkit',
        },
        { class: 'px-2 py-0.5 text-[0.8125rem] leading-[1.75] rounded-[0.25rem]', size: 'sm', ui: 'dashkit' },
        { class: 'px-5 py-3 text-[0.9375rem] leading-[1.5] rounded-[0.5rem]', size: 'lg', ui: 'dashkit' },
        {
            class: 'bg-accent border-accent text-neutral-950 hover:bg-white hover:border-white',
            ui: 'dashkit',
            variant: 'primary',
        },
        {
            class: 'bg-heavy-metal-800 border-neutral-700 text-white hover:bg-neutral-800 hover:border-neutral-500',
            ui: 'dashkit',
            variant: 'secondary',
        },
        {
            class: 'bg-outer-space-900 border-neutral-700 text-white hover:bg-neutral-800 hover:border-neutral-600',
            ui: 'dashkit',
            variant: 'white',
        },
        {
            class: 'bg-heavy-metal-800 border-outer-space-800 text-white hover:bg-neutral-800 hover:border-outer-space-700',
            ui: 'dashkit',
            variant: 'black',
        },
        {
            class: 'bg-neutral-800 border-neutral-700 text-white hover:bg-neutral-700 hover:border-neutral-600',
            ui: 'dashkit',
            variant: 'dark',
        },
        {
            class: 'bg-transparent border-accent text-accent hover:bg-accent hover:text-neutral-950 disabled:bg-transparent disabled:text-accent',
            ui: 'dashkit',
            variant: 'outline-primary',
        },
        {
            class: 'bg-transparent border-dk-danger text-dk-danger hover:bg-dk-danger hover:text-neutral-950',
            ui: 'dashkit',
            variant: 'outline-danger',
        },
        {
            class: 'bg-transparent border-dk-warning-on-dark text-dk-warning-on-dark hover:bg-dk-warning-on-dark hover:text-neutral-950',
            ui: 'dashkit',
            variant: 'outline-warning',
        },
        {
            class: 'bg-dk-warning-on-dark border-dk-warning-on-dark text-neutral-950 hover:bg-dk-warning-on-dark/90',
            ui: 'dashkit',
            variant: 'warning',
        },
        {
            class: 'bg-dk-danger border-dk-danger text-neutral-950 hover:bg-dk-danger/90',
            ui: 'dashkit',
            variant: 'danger',
        },
        // Toggle-on ring; only meaningful when paired with `variant="black"` in `btn-group-toggle`.
        { active: true, class: 'shadow-active', ui: 'dashkit' },
        // `!` because every variant sets its own text colour
        { class: 'border-dashed !text-neutral-400 hover:!text-neutral-200', dashed: true, ui: 'dashkit' },
    ],
    defaultVariants: {
        active: false,
        dashed: false,
        size: 'default',
        ui: 'tw',
        variant: 'default',
    },
    variants: {
        active: { false: '', true: '' },
        dashed: { false: '', true: '' },
        size: { compact: '', default: '', icon: '', 'icon-sm': '', inline: '', lg: '', sm: '', tile: '', toolbar: '' },
        ui: {
            dashkit: 'inline-block border text-center align-middle font-normal',
            tw: 'inline-flex items-center justify-center whitespace-nowrap',
        },
        variant: {
            accent: '',
            black: '',
            compact: '',
            danger: '',
            dark: '',
            default: '',
            destructive: '',
            ghost: '',
            link: '',
            outline: '',
            'outline-danger': '',
            'outline-primary': '',
            'outline-warning': '',
            primary: '',
            quiet: '',
            secondary: '',
            warning: '',
            white: '',
        },
    },
});

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, active, dashed, size, ui, variant, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : 'button';
        return (
            <Comp
                className={cn(buttonVariants({ active, dashed, size, ui, variant }), className)}
                ref={ref}
                {...props}
            />
        );
    },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
