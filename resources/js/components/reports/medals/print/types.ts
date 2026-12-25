import type { PrintOrientation } from '@/components/print/print-sheet';
import type { RankOption } from '@/lib/ranks';
import type { TallyMode, TallyRow } from '../tally/types';
import type { MedalRow } from '../types';

export type ReportSection = 'tally' | 'detail';

export type MedalsPrintProps = {
    /** The tab the print was opened from. */
    tab: ReportSection;
    groupBy: TallyMode;
    pageMode: PrintOrientation;
    /** Comma-separated sections, or "all". */
    printSections: string;
    tallyRows: TallyRow[];
    detailRows: MedalRow[];
    reportMeta: { title: string; printedAt: string };
    ranks: RankOption[];
};
