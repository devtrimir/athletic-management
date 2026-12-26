import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import ReportsMedalsController from '@/actions/App/Http/Controllers/ReportsMedalsController';
import { PrintSheet } from '@/components/print/print-sheet';
import { DetailsSection } from '@/components/reports/medals/print/details-section';
import { ExportPanel } from '@/components/reports/medals/print/export-panel';
import { reportFilterParams } from '@/components/reports/medals/print/print-address';
import { medalsPrintStyles } from '@/components/reports/medals/print/print-styles';
import { TallySection } from '@/components/reports/medals/print/tally-section';
import type {
    MedalsPrintProps,
    ReportSection,
} from '@/components/reports/medals/print/types';
import { usePrintSettings } from '@/components/reports/medals/print/use-print-settings';
import { useReportExport } from '@/components/reports/medals/print/use-report-export';
import { useTranslation } from '@/hooks/use-translation';

/** Longer reports take too long to print from the browser. */
const MAX_BROWSER_PRINT_ROWS = 1000;

const SECTION_OPTIONS = [
    { section: 'tally', label: 'Medal Tally' },
    { section: 'detail', label: 'Medal Details' },
] as const;

/** The history does not have the filters of the report, so pass them on. */
function backToReport(tab: ReportSection): void {
    const page =
        tab === 'detail'
            ? ReportsMedalsController.detail
            : ReportsMedalsController;
    const query = reportFilterParams().toString();

    window.location.href = page.url() + (query && `?${query}`);
}

export default function MedalsPrint({
    tab,
    groupBy,
    pageMode,
    printSections,
    tallyRows,
    detailRows,
    reportMeta,
    ranks,
}: MedalsPrintProps) {
    const { t } = useTranslation();
    const { sections, toggleSection, orientation, changeOrientation } =
        usePrintSettings({ tab, printSections, pageMode });
    // Kept here, so an export goes on while the panel is hidden.
    const reportExport = useReportExport();
    const title = t(reportMeta.title);
    const contents: Record<ReportSection, ReactNode> = {
        tally: <TallySection rows={tallyRows} />,
        detail: <DetailsSection rows={detailRows} ranks={ranks} />,
    };
    const shownSections = SECTION_OPTIONS.filter(({ section }) =>
        sections.includes(section),
    );
    const rowCount =
        (sections.includes('tally') ? tallyRows.length : 0) +
        (sections.includes('detail') ? detailRows.length : 0);
    const isTooLong = rowCount > MAX_BROWSER_PRINT_ROWS;

    return (
        <>
            <Head title={title} />
            <PrintSheet
                title={title}
                printedAt={reportMeta.printedAt}
                info={[
                    tab === 'tally'
                        ? `${t('Grouping')}: ${t(groupBy)}`
                        : `${t('Source')}: ${t('Medal Details')}`,
                ]}
                orientation={orientation}
                onOrientationChange={changeOrientation}
                onBack={() => backToReport(tab)}
                printDisabled={isTooLong}
                controls={
                    <>
                        <div className="print-control-card">
                            <span className="print-label">
                                {t('Sections')}:
                            </span>
                            {SECTION_OPTIONS.map(({ section, label }) => (
                                <label key={section} className="print-option">
                                    <input
                                        type="checkbox"
                                        checked={sections.includes(section)}
                                        onChange={() => toggleSection(section)}
                                    />
                                    <span>{t(label)}</span>
                                </label>
                            ))}
                        </div>
                        {isTooLong && (
                            <ExportPanel
                                state={reportExport}
                                rowCount={rowCount}
                                orientation={orientation}
                                groupBy={groupBy}
                                sections={sections}
                            />
                        )}
                    </>
                }
            >
                <style>{medalsPrintStyles}</style>
                {shownSections.map(({ section, label }) => (
                    <div key={section} className="section">
                        {shownSections.length > 1 && (
                            <h2 className="section-title">{t(label)}</h2>
                        )}
                        {contents[section]}
                    </div>
                ))}
            </PrintSheet>
        </>
    );
}
