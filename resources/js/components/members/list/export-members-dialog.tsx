import {
    index as exportMembers,
    print as printMembers,
} from '@/actions/App/Http/Controllers/MemberExportController';
import { ExportColumnsDialog } from '@/components/shared/export-columns-dialog';
import { appendFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import type { MemberFilters } from './types';

const EXPORT_COLUMNS = [
    { key: 'pno', label: 'PNO' },
    { key: 'full_name', label: 'Name' },
    { key: 'father_name', label: "Father's name" },
    { key: 'gender', label: 'Gender' },
    { key: 'dob', label: 'Date of birth' },
    { key: 'rank', label: 'Rank' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'email', label: 'Email' },
    { key: 'player_category', label: 'Category' },
    { key: 'player_level', label: 'Level' },
    { key: 'home_district', label: 'Home district' },
    { key: 'posting_district', label: 'Posting' },
    { key: 'joining_date', label: 'Joining date' },
    { key: 'blood_group', label: 'Blood group' },
    { key: 'caste', label: 'Caste' },
    { key: 'initial_rank', label: 'Initial rank' },
    { key: 'playable_sports', label: 'Playable sports' },
    { key: 'promotion_date', label: 'Promotion date' },
    { key: 'team_since', label: 'Team since' },
];

// Core set pre-selected for export/print — all columns together squeeze an A4
// page; users can widen the selection in the column picker.
const DEFAULT_COLUMNS = [
    'pno',
    'full_name',
    'father_name',
    'gender',
    'dob',
    'rank',
    'mobile',
    'player_category',
    'player_level',
    'home_district',
    'playable_sports',
];

/** Exports and prints the selected rows, or everything matching the filters. */
export function ExportMembersDialog({
    selectedIds,
    filters,
    hasFilters,
    filteredCount,
    totalCount,
    open,
    onOpenChange,
}: {
    selectedIds: string[];
    filters: MemberFilters;
    hasFilters: boolean;
    filteredCount: number;
    totalCount: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    function exportSummary(): string {
        if (selectedIds.length > 0) {
            return t('Exporting :n selected members.').replace(
                ':n',
                String(selectedIds.length),
            );
        }

        if (hasFilters) {
            return t('Exporting filtered results (:count total).').replace(
                ':count',
                String(filteredCount),
            );
        }

        return t('Exporting all :count members.').replace(
            ':count',
            String(totalCount),
        );
    }

    function reportUrl(path: string, columns: string[]): string {
        const params = new URLSearchParams();

        if (selectedIds.length > 0) {
            selectedIds.forEach((id) => params.append('ids[]', id));
        } else {
            appendFilters(params, filters);
        }

        columns.forEach((column) => params.append('columns[]', column));

        return `${path}?${params.toString()}`;
    }

    return (
        <ExportColumnsDialog
            title={t('Export members')}
            description={exportSummary()}
            columns={EXPORT_COLUMNS}
            defaultColumns={DEFAULT_COLUMNS}
            open={open}
            onOpenChange={onOpenChange}
            onPrint={(columns) => {
                window.open(reportUrl(printMembers.url(), columns), '_blank');
            }}
            onDownload={(columns) => {
                window.location.href = reportUrl(exportMembers.url(), columns);
            }}
        />
    );
}
