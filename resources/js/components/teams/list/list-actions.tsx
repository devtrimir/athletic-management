import { Link } from '@inertiajs/react';
import { Download, Plus, Printer } from 'lucide-react';
import { create } from '@/actions/App/Http/Controllers/TeamController';
import { Combobox } from '@/components/combobox';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { TeamsIndexProps } from './types';
import type { TeamExportState } from './use-team-export';
import type { TeamPrintState } from './use-team-print';

export function ListActions({
    sessions,
    sessionId,
    onSessionChange,
    selectedCount,
    isEmpty,
    teamExport,
    teamPrint,
}: {
    sessions: TeamsIndexProps['sessions'];
    sessionId: string | null;
    onSessionChange: (sessionId: string) => void;
    selectedCount: number;
    isEmpty: boolean;
    teamExport: TeamExportState;
    teamPrint: TeamPrintState;
}) {
    const { t } = useTranslation();

    return (
        <>
            <Combobox
                value={sessionId ?? ''}
                onValueChange={(value) => {
                    if (value) {
                        onSessionChange(value);
                    }
                }}
                items={namedOptions(sessions)}
                placeholder={t('Session')}
                searchPlaceholder={t('Search sessions…')}
                emptyMessage={t('No sessions found.')}
                className="h-8 w-40"
            />
            <Button
                variant="outline"
                size="sm"
                onClick={() => teamExport.setOpen(true)}
            >
                <Download className="mr-1.5 h-4 w-4" />
                {selectedCount > 0
                    ? t('Export :n selected').replace(
                          ':n',
                          String(selectedCount),
                      )
                    : t('Export teams')}
            </Button>
            <Button
                variant="outline"
                size="sm"
                disabled={isEmpty}
                onClick={teamPrint.openForAll}
            >
                <Printer className="mr-1.5 h-4 w-4" />
                {t('Print teams')}
            </Button>
            <Button
                variant="outline"
                size="sm"
                disabled={isEmpty}
                onClick={() => {
                    window.open(teamExport.url('sankhyatmak'), '_self');
                }}
            >
                <Download className="mr-1.5 h-4 w-4" />
                {t('Export sankhyatmak')}
            </Button>
            <Button
                variant="outline"
                size="sm"
                disabled={isEmpty}
                onClick={teamPrint.printSankhyatmak}
            >
                <Printer className="mr-1.5 h-4 w-4" />
                {t('Print sankhyatmak')}
            </Button>
            <Button asChild size="sm">
                <Link href={create.url()}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('New team')}
                </Link>
            </Button>
        </>
    );
}
