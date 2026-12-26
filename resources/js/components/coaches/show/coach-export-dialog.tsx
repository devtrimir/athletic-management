import { show as exportCoach } from '@/actions/App/Http/Controllers/CoachExportController';
import { ExportColumnsDialog } from '@/components/shared/export-columns-dialog';
import { useTranslation } from '@/hooks/use-translation';
import { EXPORT_COLUMNS, printCoach } from './coach-export';
import type { Coach } from './types';

export function CoachExportDialog({
    coach,
    open,
    onOpenChange,
}: {
    coach: Coach;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <ExportColumnsDialog
            title={t('Export coach')}
            description={coach.full_name}
            columns={EXPORT_COLUMNS}
            open={open}
            onOpenChange={onOpenChange}
            onPrint={(columns) => printCoach(coach, columns, t)}
            onDownload={(columns) => {
                window.location.href = exportCoach.url(coach, {
                    query: { columns },
                });
            }}
        />
    );
}
