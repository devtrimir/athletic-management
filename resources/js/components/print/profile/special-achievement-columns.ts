import { typeLabel } from '@/components/shared/special-achievements/types';
import type { SpecialAchievementRow } from '@/components/shared/special-achievements/types';
import { formatDate } from '@/lib/dates';
import type { PrintColumn } from './print-table';

export function specialAchievementColumns(
    t: (key: string) => string,
): PrintColumn<SpecialAchievementRow>[] {
    return [
        {
            label: 'Achievement type',
            value: (row) => typeLabel(row.achievement_type, t),
        },
        { label: 'Title', value: (row) => row.title },
        {
            label: 'Awarded on',
            value: (row) => formatDate(row.awarded_on),
            hideWhenEmpty: true,
        },
        {
            label: 'Issuing authority',
            value: (row) => row.issuing_authority,
            hideWhenEmpty: true,
        },
        {
            label: 'Order reference',
            value: (row) => row.order_reference,
            hideWhenEmpty: true,
        },
        { label: 'Place', value: (row) => row.place, hideWhenEmpty: true },
        { label: 'Remarks', value: (row) => row.remarks, hideWhenEmpty: true },
    ];
}
