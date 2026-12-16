import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { BaseTable } from '../BaseTable';

it('should use the same type scale for column and section headings', () => {
    render(
        <BaseTable>
            <BaseTable.Head>
                <BaseTable.Row>
                    <BaseTable.HeaderCell>Account</BaseTable.HeaderCell>
                </BaseTable.Row>
            </BaseTable.Head>
            <BaseTable.Body>
                <BaseTable.SectionRow>
                    <BaseTable.Cell>Signers</BaseTable.Cell>
                </BaseTable.SectionRow>
            </BaseTable.Body>
        </BaseTable>,
    );

    expect(screen.getByRole('table')).toHaveClass(
        'tabular-nums',
        '[&_thead_th]:column-heading',
        '[&_thead_th]:table-rule',
    );
    expect(screen.getByRole('row', { name: 'Signers' })).toHaveClass('column-heading');
});
