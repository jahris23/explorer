import { TableCardBody, type TableCardBodyProps } from '@components/common/TableCardBody';
import { getOwn } from '@shared/lib/object';
import getInstructionCardScrollAnchorId from '@utils/get-instruction-card-scroll-anchor-id';
import { cva } from 'class-variance-authority';
import Link from 'next/link';
import { ChevronsUp } from 'react-feather';

import { Badge } from '@/app/components/shared/ui/badge';
import { BaseTable } from '@/app/shared/ui/Table';

import type { LogRow } from '../model/to-log-rows';

type InstructionTitle = {
    name?: string | undefined;
    programName?: string | undefined;
    programId: { toBase58(): string };
};

export function ProgramLogs({
    rows,
    instructions,
    density = 'even',
}: {
    rows: readonly LogRow[];
    instructions?: readonly InstructionTitle[];
    density?: TableCardBodyProps['density'];
}) {
    return (
        <TableCardBody density={density} layout="expanded">
            {rows.map((row, index) => {
                const instruction = instructions?.at(index);

                return (
                    <BaseTable.Row key={index} data-ix-index={index}>
                        <BaseTable.Cell>
                            {instruction ? (
                                <InstructionLink index={index}>
                                    <RowHeading index={index} status={row.status} title={toTitle(instruction)} />
                                    <ChevronsUp className="mx-1.5 shrink-0 self-center text-muted" size={13} />
                                </InstructionLink>
                            ) : (
                                <div className="flex items-baseline">
                                    <RowHeading index={index} status={row.status} title={UNNAMED_INSTRUCTION_TITLE} />
                                </div>
                            )}
                            {row.lines.length > 0 && (
                                <div className="flex flex-col gap-0.5 whitespace-pre-wrap pt-2 font-mono leading-5 [overflow-wrap:anywhere]">
                                    {row.lines.map((line, key) => (
                                        <span key={key} className="flex">
                                            <span className="shrink-0 whitespace-pre text-dk-gray-700">
                                                {line.prefix}
                                            </span>
                                            <span className={logTextVariants({ variant: line.style })}>
                                                {line.text}
                                            </span>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </BaseTable.Cell>
                    </BaseTable.Row>
                );
            })}
        </TableCardBody>
    );
}

function InstructionLink({ index, children }: React.PropsWithChildren<{ index: number }>) {
    return (
        <Link
            className="flex min-h-6 items-baseline hover:underline hover:underline-offset-4"
            href={`#${getInstructionCardScrollAnchorId([index + 1])}`}
        >
            {children}
        </Link>
    );
}

function RowHeading({ index, status, title }: { index: number; status: LogRow['status']; title: string }) {
    return (
        <>
            <Badge ui="dashkit" variant={getOwn(BADGE_VARIANT, status)} baseline className="mr-2 shrink-0 font-mono">
                #{index + 1}
            </Badge>
            <span className="text-sm font-medium leading-5 text-dk-white [overflow-wrap:anywhere]">{title}</span>
        </>
    );
}

const BADGE_VARIANT = { failed: 'danger', none: 'default', success: 'success' } as const;

const UNNAMED_INSTRUCTION_TITLE = 'Instruction';
const PROGRAM_SUFFIX = ' Program';

function toTitle({ name, programName, programId }: InstructionTitle): string {
    const program = programName?.endsWith(PROGRAM_SUFFIX)
        ? programName.slice(0, -PROGRAM_SUFFIX.length)
        : (programName ?? programId.toBase58());

    return `${program} ${name ?? UNNAMED_INSTRUCTION_TITLE}`;
}

const logTextVariants = cva('', {
    variants: {
        variant: {
            danger: 'text-dk-danger',
            info: 'text-dk-info',
            muted: 'text-dk-gray-700',
            success: 'text-dk-success-on-dark',
        },
    },
});
