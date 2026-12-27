import type { PrintOrientation } from '@/components/print/print-sheet';
import type { ReportTableData } from '@/components/reports/show/types';
import type { TallyMode } from '../tally/types';

export type ReportSection = 'tally' | 'detail';

export type MedalsPrintProps = {
    /** The tab the print was opened from. */
    tab: ReportSection;
    groupBy: TallyMode;
    pageMode: PrintOrientation;
    /** Comma-separated sections, or "all". */
    printSections: string;
    tables: Record<ReportSection, ReportTableData>;
    /** Keys of the columns that were on the page, of both tables. */
    chosenColumns: string[];
    filterLines: string[];
    printedAt: string;
};
