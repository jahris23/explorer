import React from 'react';

import { BaseCodeBlock } from '@/app/shared/ui/CodeBlock';

export type CodeExampleLanguage = 'rust' | 'shell' | 'typescript' | 'url';

export function BaseCodeExample({
    code,
    focus,
    language,
}: {
    code: string;
    focus: string;
    language: CodeExampleLanguage;
}) {
    return (
        // The addresses are made up, so the sample has no copy control and its caption says it is illustrative.
        <BaseCodeBlock
            caption={EXAMPLE_LABEL}
            variant="reference"
            wrap="wrap"
            code={code.split('\n').map((line, i) => (
                // Lines of a fixed snippet never reorder, so the index is a stable key.
                <span key={i} className="block" style={wrapIndentStyle(line)}>
                    {language === 'shell' && i === 0 && <span className="select-none text-outer-space-300">$ </span>}
                    {/* An empty block span has no height, so a blank line keeps one space to hold its row. */}
                    {line === '' ? ' ' : renderLine(line, focus)}
                </span>
            ))}
        />
    );
}

export const EXAMPLE_LABEL = 'Illustrative example';

function renderLine(line: string, focus: string): React.ReactNode {
    const at = line.indexOf(focus);
    if (at === -1) {
        return <span className="text-outer-space-300">{line}</span>;
    }
    return (
        <>
            <span className="text-outer-space-300">{line.slice(0, at)}</span>
            <mark className="bg-transparent p-0 text-white underline underline-offset-4">{focus}</mark>
            <span className="text-outer-space-300">{line.slice(at + focus.length)}</span>
        </>
    );
}

const WRAP_EXTRA_INDENT = 2;

function wrapIndentStyle(line: string): React.CSSProperties {
    const indent = line.length - line.trimStart().length + WRAP_EXTRA_INDENT;
    return { paddingLeft: `${indent}ch`, textIndent: `-${indent}ch` };
}
