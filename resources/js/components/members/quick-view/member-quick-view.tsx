import { usePage } from '@inertiajs/react';
import MemberPreviewController from '@/actions/App/Http/Controllers/Api/V1/MemberPreviewController';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import { index as exportMembersUrl } from '@/actions/App/Http/Controllers/MemberExportController';
import { QuickViewSheet } from '@/components/shared/quick-view-sheet';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import { useTranslation } from '@/hooks/use-translation';
import { printInNewWindow } from '@/lib/print-window';
import { AchievementsSection } from './achievements-section';
import { normalizePreview } from './helpers';
import { PersonalSection } from './personal-section';
import { buildPrintHtml } from './print-html';
import { QuickViewHeader } from './quick-view-header';
import { ServiceSection } from './service-section';
import { StatusHistorySection } from './status-history-section';
import { TeamHistorySection } from './team-history-section';
import type { MemberPreview } from './types';

export function MemberQuickView({
    memberId,
    open,
    onClose,
}: {
    memberId: number | null;
    open: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };
    const preview = useQuickViewData<MemberPreview>(
        memberId !== null ? MemberPreviewController.url(memberId) : null,
        open,
    );
    const data = preview.data && normalizePreview(preview.data);

    return (
        <QuickViewSheet
            open={open}
            onClose={onClose}
            loading={preview.loading}
            error={preview.error}
            header={data && <QuickViewHeader data={data} />}
            exportUrl={
                memberId !== null
                    ? `${exportMembersUrl.url()}?ids[]=${memberId}`
                    : '#'
            }
            onPrint={
                data &&
                (() =>
                    printInNewWindow(
                        buildPrintHtml(data, t, data.ranks ?? [], locale),
                    ))
            }
            profileUrl={
                memberId !== null ? MemberController.show.url(memberId) : null
            }
        >
            {data && (
                <>
                    <PersonalSection data={data} />
                    <ServiceSection data={data} />
                    <StatusHistorySection history={data.status_history} />
                    <TeamHistorySection history={data.team_history} />
                    <AchievementsSection achievements={data.achievements} />
                </>
            )}
        </QuickViewSheet>
    );
}
