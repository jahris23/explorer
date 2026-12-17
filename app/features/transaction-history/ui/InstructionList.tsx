import { Copyable } from '@components/common/Copyable';
import { type InstructionSummary, UNKNOWN_INSTRUCTION_NAME, UNKNOWN_PROGRAM_NAME } from '@entities/transaction-data';

import { Skeleton } from '@/app/components/shared/ui/skeleton';

import { summarizeInstructions } from '../lib/summarize-instructions';
import type { RowTransactionState } from '../model/use-row-transaction';
import { RetryButton } from './RetryButton';

export function ProgramsBlock({ state }: { state: RowTransactionState }) {
    switch (state.status) {
        case 'loading':
            return <InstructionListSkeleton />;
        case 'failed':
            return <RetryButton label="Retry loading programs" onRetry={state.retry} />;
        case 'loaded':
            return state.summaries.length > 0 ? (
                <InstructionList instructions={state.summaries} />
            ) : (
                <span className="text-outer-space-300">—</span>
            );
        default:
            return state satisfies never;
    }
}

type InstructionListProps = {
    instructions: readonly InstructionSummary[];
};

export function InstructionList({ instructions }: InstructionListProps) {
    const summarized = summarizeInstructions(instructions);
    return (
        <div className="flex flex-col gap-0.5">
            {summarized.map(({ instruction, count }, i) => (
                <InstructionLine key={i} instruction={instruction} count={count} />
            ))}
        </div>
    );
}

function InstructionListSkeleton() {
    return (
        <div className="my-1 flex flex-col gap-1">
            <Skeleton className="h-3.5 w-44" />
            <Skeleton className="h-3.5 w-36" />
        </div>
    );
}

function InstructionLine({ instruction, count }: { instruction: InstructionSummary; count: number }) {
    const programId = instruction.nameLookup?.programId;
    return (
        <span className="cursor-default text-dk-sm font-normal leading-[1.375rem] [overflow-wrap:anywhere] lg:leading-5">
            {count > 1 && <span className="mr-1.5 whitespace-nowrap font-mono text-outer-space-300">{count} ×</span>}
            <span className="text-program">
                {programId && instruction.programName === UNKNOWN_PROGRAM_NAME ? (
                    <Copyable text={programId} noun="program ID">
                        <span className="font-mono" title={programId}>
                            {programId.slice(0, 5)}…{programId.slice(-5)}
                        </span>
                    </Copyable>
                ) : (
                    instruction.programName
                )}
                :{' '}
            </span>
            <span className="text-outer-space-200">
                {instruction.name === UNKNOWN_INSTRUCTION_NAME ? 'Undecoded instruction' : instruction.name}
            </span>
        </span>
    );
}
