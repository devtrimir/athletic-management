import { useState } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportColumn, ReportRow } from './types';

/** Opens the names behind a number, with the filters of the report. */
export function useAthletesDialog(filters: Record<string, string>) {
    const { t } = useTranslation();
    // The address stays while the dialog closes, so its content does not vanish.
    const [content, setContent] = useState<{
        title: string;
        url: string | null;
    }>({ title: '', url: null });
    const [open, setOpen] = useState(false);

    function openAthletes(column: ReportColumn, row: ReportRow | null): void {
        const query = {
            ...filters,
            count: column.key,
            ...(row?.group ? { group: row.group } : {}),
        };

        setContent({
            title: `${row?.cells.name ?? t('Total')} · ${column.label}`,
            url: ReportController.strengthAthletes.url({ query }),
        });
        setOpen(true);
    }

    return {
        openAthletes,
        dialog: { ...content, open, onOpenChange: setOpen },
    };
}
