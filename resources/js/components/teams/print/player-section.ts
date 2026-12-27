import { formatDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import { normalizePlayerCategory } from '@/lib/player-category';
import { humanizeCode } from '@/lib/print-values';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';
import type { TeamMemberRow } from '../show/types';
import type { Translate } from './types';

export type PlayerTableContext = {
    ranks: RankOption[];
    selectedSessionId: number | null;
    t: Translate;
};

type PlayerSection = {
    key: string;
    heading: string;
    emptyMessage: string;
    players: TeamMemberRow[];
    showLeftOn: boolean;
    isVisible: boolean;
};

/** Players of the session being printed are still in the team, so they have no leaving date. */
export function leftOnText(
    player: TeamMemberRow,
    selectedSessionId: number | null,
): string {
    const leftOn = player.left_on?.trim() ?? '';
    const isInPrintedSession =
        selectedSessionId !== null && player.session?.id === selectedSessionId;

    if (isInPrintedSession || leftOn.startsWith('0000-00-00')) {
        return '';
    }

    return formatDate(leftOn);
}

function categoryText(category: string | null | undefined): string {
    return normalizePlayerCategory(category) === 'GD'
        ? 'GD'
        : humanizeCode(category ?? '');
}

function eventCell(player: TeamMemberRow): string {
    const profile = player.member?.playable_profile;

    return [profile?.sport_event, profile?.weight, profile?.position]
        .map((part) => part?.trim())
        .filter(Boolean)
        .map(escapeHtml)
        .join('<br>');
}

function playerRow(
    player: TeamMemberRow,
    index: number,
    showLeftOn: boolean,
    { ranks, selectedSessionId, t }: PlayerTableContext,
): string {
    const member = player.member;
    const posting =
        member?.posting_district?.name ?? member?.current_unit?.name;
    const leftOnCell = showLeftOn
        ? `<td class="compact-col">${escapeHtml(leftOnText(player, selectedSessionId))}</td>`
        : '';

    return `
        <tr>
            <td class="num">${index + 1}</td>
            <td class="event-col">${eventCell(player)}</td>
            <td class="compact-col">${escapeHtml(rankLabel(member?.rank, ranks))}</td>
            <td class="compact-col">${escapeHtml(member?.pno)}</td>
            <td class="name-col">${escapeHtml(member?.full_name.trim())}</td>
            <td class="compact-col">${escapeHtml(player.role ? t(player.role) : '')}</td>
            <td class="posting-col">${escapeHtml(posting?.trim())}</td>
            <td class="compact-col">${escapeHtml(formatDate(player.joined_on))}</td>
            ${leftOnCell}
            <td class="compact-col">${escapeHtml(member?.mobile)}</td>
            <td class="compact-col">${escapeHtml(categoryText(member?.player_category))}</td>
        </tr>`;
}

/** One player table. The document's script shows and hides it by its key. */
export function playerSection(
    section: PlayerSection,
    context: PlayerTableContext,
): string {
    const { t } = context;
    const { showLeftOn } = section;
    const rows = section.players
        .map((player, index) => playerRow(player, index, showLeftOn, context))
        .join('');
    const emptyRow = `<tr><td colspan="${showLeftOn ? 11 : 10}" class="muted">${section.emptyMessage}</td></tr>`;

    return `
        <section class="sheet print-section" data-print-section="${section.key}" style="display:${section.isVisible ? 'block' : 'none'}">
            ${section.heading}
            <div class="table-wrap">
                <table class="player-table">
                    <thead>
                        <tr>
                            <th class="num">${t('S.No.')}</th>
                            <th class="event-col">${t('Event')}<br>${t('Weight')}<br>${t('Position')}</th>
                            <th class="compact-col">${t('Rank')}</th>
                            <th class="compact-col">${t('PNO')}</th>
                            <th class="name-col">${t('Name')}</th>
                            <th class="compact-col">${t('Role')}</th>
                            <th class="posting-col">${t('Posting')}</th>
                            <th class="compact-col">${t('Joined on')}</th>
                            ${showLeftOn ? `<th class="compact-col">${t('Left on')}</th>` : ''}
                            <th class="compact-col">${t('Mobile')}</th>
                            <th class="compact-col">${t('Player category')}</th>
                        </tr>
                    </thead>
                    <tbody>${rows || emptyRow}</tbody>
                </table>
            </div>
        </section>`;
}
