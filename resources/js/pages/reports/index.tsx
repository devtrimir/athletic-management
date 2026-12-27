import { Head, setLayoutProps } from '@inertiajs/react';
import Heading from '@/components/heading';
import { ReportGroupCard } from '@/components/reports/report-group-card';
import { REPORT_GROUPS } from '@/components/reports/report-groups';
import { useTranslation } from '@/hooks/use-translation';

export default function ReportsIndex() {
    const { t } = useTranslation();

    setLayoutProps({
        breadcrumbs: [{ title: t('Reports') }],
    });

    return (
        <>
            <Head title={t('Reports')} />

            <div className="mx-auto w-full max-w-5xl space-y-4">
                <Heading
                    variant="small"
                    title={t('Reports')}
                    description={t('Select a report to view')}
                />

                {/* Columns, not a grid: the groups differ in length and would leave gaps in a grid. */}
                <div className="gap-4 lg:columns-2">
                    {REPORT_GROUPS.map((group) => (
                        <div
                            key={group.title}
                            className="break-inside-avoid pb-4"
                        >
                            <ReportGroupCard group={group} />
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
