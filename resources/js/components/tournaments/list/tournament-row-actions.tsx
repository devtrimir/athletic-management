import { Link } from '@inertiajs/react';
import { Eye, FileDown, Info, Printer } from 'lucide-react';
import type { ComponentProps } from 'react';
import { show as showTournament } from '@/actions/App/Http/Controllers/TournamentController';
import {
    eventsExport,
    eventsReport,
} from '@/actions/App/Http/Controllers/TournamentExportController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { openInNewTab } from '@/lib/open-in-new-tab';

export function TournamentRowActions({
    tournamentId,
    onQuickOverview,
}: {
    tournamentId: number;
    onQuickOverview: () => void;
}) {
    const { t } = useTranslation();

    function exportReport(): void {
        window.location.href = eventsExport.url(tournamentId);
    }

    return (
        <div className="flex justify-center gap-0.5">
            <IconButton
                title={t('Print report')}
                onClick={() => openInNewTab(eventsReport.url(tournamentId))}
            >
                <Printer className="h-4 w-4 text-emerald-600" />
            </IconButton>
            <IconButton title={t('Excel export')} onClick={exportReport}>
                <FileDown className="h-4 w-4 text-blue-600" />
            </IconButton>
            <IconButton title={t('Quick overview')} onClick={onQuickOverview}>
                <Info className="h-4 w-4 text-amber-600" />
            </IconButton>
            <IconButton title={t('View')} asChild>
                <Link href={showTournament.url(tournamentId)}>
                    <Eye className="h-4 w-4 text-sky-600" />
                </Link>
            </IconButton>
        </div>
    );
}

function IconButton(props: ComponentProps<typeof Button>) {
    return (
        <Button variant="ghost" size="icon" className="h-8 w-8" {...props} />
    );
}
