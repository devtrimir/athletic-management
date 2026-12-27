import { useState } from 'react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import type { ReportColumn, ReportRow } from '../show/types';
import type { RankingQuery } from './use-ranking-filters';

/** Opens the performance of an athlete and the results behind a number, with the filters of the report. */
export function useRankingDialogs(reportKey: string, query: RankingQuery) {
    // The addresses stay while a dialog closes, so its content does not vanish.
    const [memberUrl, setMemberUrl] = useState<string | null>(null);
    const [memberOpen, setMemberOpen] = useState(false);
    const [results, setResults] = useState<{
        title: string;
        url: string | null;
    }>({ title: '', url: null });
    const [resultsOpen, setResultsOpen] = useState(false);

    function openMember(member: number): void {
        setMemberUrl(
            ReportController.memberPerformanceDetail.url(
                { key: reportKey, member },
                { query },
            ),
        );
        setMemberOpen(true);
    }

    function openResults(
        title: string,
        { group }: ReportRow,
        choice: { metric: string; member_id?: number | null },
    ): void {
        // The server writes the group as "sport=5&session=3".
        const scope = Object.fromEntries(new URLSearchParams(group ?? ''));

        setResults({
            title,
            url: ReportController.playerPerformanceDrilldown.url(reportKey, {
                query: { ...query, scope, ...choice },
            }),
        });
        setResultsOpen(true);
    }

    return {
        openMember,
        openSection: (row: ReportRow) =>
            openResults(row.section ?? '', row, { metric: 'all' }),
        openCount: (column: ReportColumn, row: ReportRow | null) => {
            // The numbers of the total row do not open anything.
            if (row !== null) {
                openResults(`${row.cells.member} · ${column.label}`, row, {
                    metric: column.key,
                    member_id: row.member_id,
                });
            }
        },
        memberDialog: {
            url: memberUrl,
            open: memberOpen,
            onOpenChange: setMemberOpen,
        },
        resultsDialog: {
            ...results,
            open: resultsOpen,
            onOpenChange: setResultsOpen,
        },
    };
}
