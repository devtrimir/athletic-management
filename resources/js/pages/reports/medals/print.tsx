import { Head } from '@inertiajs/react';
import ReportsMedalsController from '@/actions/App/Http/Controllers/ReportsMedalsController';
import { PrintSheet } from '@/components/print/print-sheet';
import { CheckboxGroup } from '@/components/reports/medals/print/checkbox-group';
import { ExportPanel } from '@/components/reports/medals/print/export-panel';
import { reportFilterParams } from '@/components/reports/medals/print/print-address';
import { medalsPrintStyles } from '@/components/reports/medals/print/print-styles';
import { SectionTable } from '@/components/reports/medals/print/section-table';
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
    tables,
    chosenColumns,
    filterLines,
    printedAt,
}: MedalsPrintProps) {
    const { t } = useTranslation();
    const {
        sections,
        toggleSection,
        columns,
        toggleColumn,
        orientation,
        changeOrientation,
    } = usePrintSettings({ tab, printSections, pageMode, chosenColumns });
    // Kept here, so an export goes on while the panel is hidden.
    const reportExport = useReportExport();
    const shownSections = SECTION_OPTIONS.filter(({ section }) =>
        sections.includes(section),
    );
    const title = shownSections.map(({ label }) => t(label)).join(' · ');
    const rowCount = sections.reduce(
        (count, section) => count + tables[section].rows.length,
        0,
    );
    const isTooLong = rowCount > MAX_BROWSER_PRINT_ROWS;

    return (
        <>
            <Head title={title} />
            <PrintSheet
                title={title}
                printedAt={printedAt}
                info={filterLines}
                orientation={orientation}
                onOrientationChange={changeOrientation}
                onBack={() => backToReport(tab)}
                printDisabled={isTooLong}
                controls={
                    <>
                        <CheckboxGroup
                            title={t('Sections')}
                            options={SECTION_OPTIONS.map(
                                ({ section, label }) => ({
                                    key: section,
                                    label: t(label),
                                }),
                            )}
                            checkedKeys={sections}
                            onToggle={toggleSection}
                        />
                        {shownSections.map(({ section, label }) => (
                            <CheckboxGroup
                                key={section}
                                title={
                                    shownSections.length > 1
                                        ? `${t('Columns')} – ${t(label)}`
                                        : t('Columns')
                                }
                                options={tables[section].columns.filter(
                                    ({ required }) => !required,
                                )}
                                checkedKeys={columns}
                                onToggle={toggleColumn}
                            />
                        ))}
                        {isTooLong && (
                            <ExportPanel
                                state={reportExport}
                                rowCount={rowCount}
                                orientation={orientation}
                                groupBy={groupBy}
                                sections={sections}
                                columns={columns}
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
                        <SectionTable
                            table={tables[section]}
                            visibleKeys={columns}
                        />
                    </div>
                ))}
            </PrintSheet>
        </>
    );
}
