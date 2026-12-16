import * as React from 'react';

import { Card } from '@/app/shared/ui/Card';
import { SECTION_RULES } from '@/app/shared/ui/spacing';

export type OverviewCardProps = {
    title?: React.ReactNode;
    actions?: React.ReactNode;
    note?: React.ReactNode;
    id?: string;
    children: React.ReactNode;
};

export function OverviewCard({ title, actions, note, id, children }: OverviewCardProps) {
    return (
        <section id={id} className="flex flex-col gap-3">
            {(title || actions) && (
                <div className="flex min-h-[1.75rem] items-center gap-2">
                    <h2 className="section-title flex flex-1 items-center gap-2">{title}</h2>
                    {actions}
                </div>
            )}
            {note}
            <Card ui="dashkit" marginBottom="none" className={SECTION_RULES}>
                <div className="flex min-w-0 flex-col overflow-x-clip">{children}</div>
            </Card>
        </section>
    );
}
