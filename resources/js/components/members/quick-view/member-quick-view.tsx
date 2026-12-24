import { Link, usePage } from '@inertiajs/react';
import { ExternalLink, Printer } from 'lucide-react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import { index as exportMembersUrl } from '@/actions/App/Http/Controllers/MemberExportController';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { printInNewWindow } from '@/lib/print-window';
import { AchievementsSection } from './achievements-section';
import { PersonalSection } from './personal-section';
import { buildPrintHtml } from './print-html';
import { QuickViewHeader } from './quick-view-header';
import { ServiceSection } from './service-section';
import { StatusHistorySection } from './status-history-section';
import { TeamHistorySection } from './team-history-section';
import { useMemberPreview } from './use-member-preview';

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
    const { data, error, loading } = useMemberPreview(memberId, open);

    const handlePrint = () => {
        if (data) {
            printInNewWindow(buildPrintHtml(data, t, data.ranks ?? [], locale));
        }
    };

    const exportUrl =
        memberId !== null ? exportMembersUrl.url() + '?ids[]=' + memberId : '#';

    return (
        <Sheet
            open={open}
            onOpenChange={(v) => {
                if (!v) {
                    onClose();
                }
            }}
        >
            <SheetContent
                side="right"
                className="flex w-full flex-col sm:max-w-2xl"
            >
                <SheetHeader className="border-b pb-4">
                    {loading || !data ? (
                        <div className="space-y-2">
                            <SheetTitle className="sr-only">
                                {t('Loading…')}
                            </SheetTitle>
                            <Skeleton className="h-6 w-48" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                    ) : (
                        <QuickViewHeader data={data} />
                    )}
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-1">
                    {loading && (
                        <div className="space-y-3 py-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Skeleton key={i} className="h-4 w-full" />
                            ))}
                        </div>
                    )}

                    {error && (
                        <p className="py-8 text-center text-sm text-destructive">
                            {t('Could not load details.')}
                        </p>
                    )}

                    {data && (
                        <div className="py-2">
                            <PersonalSection data={data} />
                            <ServiceSection data={data} />
                            <StatusHistorySection
                                history={data.status_history}
                            />
                            <TeamHistorySection history={data.team_history} />
                            <AchievementsSection
                                achievements={data.achievements}
                            />
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 border-t pt-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            window.open(exportUrl, '_blank');
                        }}
                    >
                        {t('Export')}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handlePrint}
                        disabled={!data}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                    {memberId !== null && (
                        <Button asChild size="sm" className="ml-auto">
                            <Link href={MemberController.show.url(memberId)}>
                                <ExternalLink className="mr-1.5 h-4 w-4" />
                                {t('Open profile')}
                            </Link>
                        </Button>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
