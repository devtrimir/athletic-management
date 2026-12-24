import { usePage } from '@inertiajs/react';
import TeamPreviewController from '@/actions/App/Http/Controllers/Api/V1/TeamPreviewController';
import TeamController from '@/actions/App/Http/Controllers/TeamController';
import { index as exportTeamsUrl } from '@/actions/App/Http/Controllers/TeamExportController';
import { QuickViewSheet } from '@/components/shared/quick-view-sheet';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import { useTranslation } from '@/hooks/use-translation';
import { printInNewWindow } from '@/lib/print-window';
import { buildPrintHtml } from './print-html';
import { QuickViewHeader } from './quick-view-header';
import { TeamSections } from './team-sections';
import type { TeamPreview } from './types';

export function TeamQuickView({
    teamId,
    open,
    sessionId,
    sessionName,
    historical = false,
    onClose,
}: {
    teamId: number | null;
    open: boolean;
    sessionId?: string | null;
    sessionName?: string | null;
    historical?: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };
    // The details and the profile link follow the session chosen in the list.
    const inSession = {
        query: sessionId ? { 'filter[session_id]': sessionId } : {},
    };
    const { data, error, loading } = useQuickViewData<TeamPreview>(
        teamId !== null ? TeamPreviewController.url(teamId, inSession) : null,
        open,
    );

    return (
        <QuickViewSheet
            open={open}
            onClose={onClose}
            loading={loading}
            error={error}
            header={
                data && (
                    <QuickViewHeader
                        data={data}
                        sessionName={sessionName ?? data.session?.name ?? null}
                        historical={historical}
                    />
                )
            }
            exportUrl={
                teamId !== null
                    ? `${exportTeamsUrl.url()}?ids[]=${teamId}`
                    : '#'
            }
            onPrint={
                data &&
                (() => printInNewWindow(buildPrintHtml(data, t, locale)))
            }
            profileUrl={
                teamId !== null
                    ? TeamController.show.url(teamId, inSession)
                    : null
            }
        >
            {data && <TeamSections data={data} />}
        </QuickViewSheet>
    );
}
