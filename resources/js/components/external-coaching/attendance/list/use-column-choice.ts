import { useState } from 'react';
import { ALL_COLUMNS, DEFAULT_COLUMNS } from './export-columns';

/** Columns ticked for the Excel file or the print. At least one always stays ticked. */
export function useColumnChoice() {
    const [chosen, setChosen] = useState(DEFAULT_COLUMNS);

    function setColumns(columns: string[], checked: boolean): void {
        setChosen((current) => {
            if (checked) {
                return [...new Set([...current, ...columns])];
            }

            const rest = current.filter((column) => !columns.includes(column));

            return rest.length > 0 ? rest : current;
        });
    }

    return {
        chosen,
        setColumns,
        chooseAll: () => setChosen(ALL_COLUMNS),
        chooseDefault: () => setChosen(DEFAULT_COLUMNS),
    };
}

export type ColumnChoice = ReturnType<typeof useColumnChoice>;
