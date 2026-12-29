import { formatDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import { playerCategoryLabel } from '@/lib/player-category';
import { openHtmlWindow } from '@/lib/print-window';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import { displayPostingLocation } from './helpers';
import type { Member } from './types';

export const EXPORT_COLUMNS: { key: string; label: string }[] = [
    // { key: 'member_code', label: 'Member code' },
    { key: 'pno', label: 'PNO' },
    { key: 'full_name', label: 'Name' },
    { key: 'father_name', label: "Father's name" },
    { key: 'gender', label: 'Gender' },
    { key: 'dob', label: 'Date of birth' },
    { key: 'rank', label: 'Rank' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'email', label: 'Email' },
    { key: 'current_status', label: 'Status' },
    { key: 'player_category', label: 'Category' },
    { key: 'player_level', label: 'Level' },
    { key: 'unit', label: 'Posting' },
    { key: 'home_district', label: 'Home district' },
    { key: 'joining_date', label: 'Joining date' },
    { key: 'blood_group', label: 'Blood group' },
    { key: 'caste', label: 'Caste' },
    { key: 'initial_rank', label: 'Initial rank' },
    { key: 'playable_sports', label: 'Playable sports' },
    { key: 'promotion_date', label: 'Promotion date' },
    { key: 'team_since', label: 'Team since' },
];

type ExportContext = {
    ranks: RankOption[];
    locale: string;
    t: (key: string) => string;
};

function columnValue(
    member: Member,
    key: string,
    { ranks, locale, t }: ExportContext,
): string {
    switch (key) {
        case 'pno':
            return member.pno ?? '';
        case 'full_name':
            return member.full_name;
        case 'father_name':
            return member.father_name ?? '';
        case 'gender':
            return member.gender === 'M'
                ? t('Male')
                : member.gender === 'F'
                  ? t('Female')
                  : t('Other gender');
        case 'dob':
            return formatDate(member.dob);
        case 'rank':
            return member.rank
                ? resolveRankLabel(member.rank, ranks, locale)
                : '';
        case 'mobile':
            return member.mobile ?? '';
        case 'email':
            return member.email ?? '';
        case 'current_status':
            return statusLabel(member.current_status, t);
        case 'player_category':
            return playerCategoryLabel(member.player_category, t);
        case 'player_level':
            return member.player_level ?? '';
        case 'unit':
            return displayPostingLocation(member) ?? '';
        case 'home_district':
            return member.home_district?.name ?? '';
        case 'joining_date':
            return formatDate(member.joining_date);
        case 'blood_group':
            return member.blood_group ?? '';
        case 'caste':
            return member.caste ?? '';
        case 'initial_rank':
            return member.initial_rank
                ? resolveRankLabel(member.initial_rank, ranks, locale)
                : '';
        case 'playable_sports':
            return member.playable_sports
                .map((sport) =>
                    [sport.name, sport.role, sport.position, sport.notes]
                        .filter(Boolean)
                        .join(' · '),
                )
                .join(' | ');
        case 'promotion_date':
            return formatDate(member.promotion_date);
        case 'team_since':
            return formatDate(member.team_since);
        default:
            return '';
    }
}

/** Opens a one-row table of the chosen columns in a new window and prints it. */
export function printMember(
    member: Member,
    columnKeys: string[],
    context: ExportContext,
): void {
    const { t } = context;
    const cols = EXPORT_COLUMNS.filter((c) => columnKeys.includes(c.key));
    const headers = cols
        .map(
            (c) =>
                `<th style="border:1px solid #ccc;padding:6px 10px;background:#f5f5f5;text-align:left">${t(c.label)}</th>`,
        )
        .join('');
    const cells = cols
        .map(
            (c) =>
                `<td style="border:1px solid #ccc;padding:6px 10px">${escapeHtml(columnValue(member, c.key, context))}</td>`,
        )
        .join('');
    const name = escapeHtml(member.full_name);
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${name}</title><style>body{font-family:sans-serif;padding:20px}table{border-collapse:collapse;width:100%}@media print{@page{size:landscape}}</style></head><body><h2 style="margin-bottom:12px">${name}</h2><table><thead><tr>${headers}</tr></thead><tbody><tr>${cells}</tr></tbody></table></body></html>`;
    const win = openHtmlWindow(html);

    if (!win) {
        return;
    }

    win.onload = () => {
        win.print();
        win.close();
    };
}
