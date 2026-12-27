import { Head, setLayoutProps } from '@inertiajs/react';
import Heading from '@/components/heading';
import { ReportCard } from '@/components/reports/report-card';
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

            <div className="py-6">
                <Heading
                    title={t('Reports')}
                    description={t('Select a report to view')}
                />

                <div className="space-y-8">
                    {REPORT_GROUPS.map(({ title, reports }) => (
                        <section key={title} className="space-y-3">
                            <h3 className="text-sm font-semibold">
                                {t(title)}
                            </h3>
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {reports.map((report) => (
                                    <ReportCard
                                        key={report.key}
                                        report={report}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </div>
        </>
    );
}
