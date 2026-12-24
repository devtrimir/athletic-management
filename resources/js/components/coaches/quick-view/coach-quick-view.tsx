import CoachPreviewController from '@/actions/App/Http/Controllers/Api/V1/CoachPreviewController';
import CoachController from '@/actions/App/Http/Controllers/CoachController';
import { index as exportCoachesUrl } from '@/actions/App/Http/Controllers/CoachExportController';
import { QuickViewSheet } from '@/components/shared/quick-view-sheet';
import { useQuickViewData } from '@/hooks/use-quick-view-data';
import { useTranslation } from '@/hooks/use-translation';
import { printInNewWindow } from '@/lib/print-window';
import { PlayingAchievementsSection } from './playing-achievements-section';
import { buildPrintHtml } from './print-html';
import { ProfileSections } from './profile-sections';
import { QuickViewHeader } from './quick-view-header';
import {
    AssignmentHistorySection,
    CertificationsSection,
    SpecialAchievementsSection,
    SportsSection,
} from './record-sections';
import type { CoachPreview } from './types';

export function CoachQuickView({
    coachId,
    open,
    onClose,
}: {
    coachId: number | null;
    open: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { data, error, loading } = useQuickViewData<CoachPreview>(
        coachId !== null ? CoachPreviewController.url(coachId) : null,
        open,
    );

    return (
        <QuickViewSheet
            open={open}
            onClose={onClose}
            loading={loading}
            error={error}
            header={data && <QuickViewHeader data={data} />}
            exportUrl={
                coachId !== null
                    ? `${exportCoachesUrl.url()}?ids[]=${coachId}`
                    : '#'
            }
            onPrint={data && (() => printInNewWindow(buildPrintHtml(data, t)))}
            profileUrl={
                coachId !== null ? CoachController.show.url(coachId) : null
            }
        >
            {data && (
                <>
                    <ProfileSections data={data} />
                    <CertificationsSection data={data} />
                    <SportsSection data={data} />
                    <SpecialAchievementsSection data={data} />
                    <PlayingAchievementsSection data={data} />
                    <AssignmentHistorySection data={data} />
                </>
            )}
        </QuickViewSheet>
    );
}
