import { useState } from 'react';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { rememberPrintSetting } from './print-address';
import type { MedalsPrintProps, ReportSection } from './types';

const SECTIONS: ReportSection[] = ['tally', 'detail'];

function readSections(printSections: string): ReportSection[] {
    const names = printSections
        .toLowerCase()
        .split(',')
        .map((name) => name.trim());

    return names.includes('all')
        ? SECTIONS
        : SECTIONS.filter((section) => names.includes(section));
}

/** Sections and paper orientation. At least one section is always printed. */
export function usePrintSettings({
    tab,
    printSections,
    pageMode,
}: Pick<MedalsPrintProps, 'tab' | 'printSections' | 'pageMode'>) {
    const [orientation, setOrientation] = useState(pageMode);
    const [sections, setSections] = useState(() =>
        orOpenedTab(readSections(printSections)),
    );

    function orOpenedTab(chosen: ReportSection[]): ReportSection[] {
        return chosen.length > 0 ? chosen : [tab];
    }

    function toggleSection(toggled: ReportSection): void {
        const chosen = orOpenedTab(
            SECTIONS.filter((section) =>
                section === toggled
                    ? !sections.includes(section)
                    : sections.includes(section),
            ),
        );

        setSections(chosen);
        rememberPrintSetting('print_sections', chosen.join(','));
    }

    function changeOrientation(next: PrintOrientation): void {
        setOrientation(next);
        rememberPrintSetting('page_mode', next);
    }

    return { sections, toggleSection, orientation, changeOrientation };
}
