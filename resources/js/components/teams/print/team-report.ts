import { escapeHtml } from '@/lib/escape-html';
import { normalizePlayerCategory } from '@/lib/player-category';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';
import type { TeamMemberRow } from '../show/types';
import { coachesSection } from './coaches-section';
import type { PlayerTableContext } from './player-section';
import { leftOnText, playerSection } from './player-section';
import type { PrintOptions } from './print-options';
import type { PrintTeam, TeamPrintReport, Translate } from './types';

type PlayerGroup = {
    key: string;
    title: string;
    removedTitle: string;
    includes: (player: TeamMemberRow) => boolean;
    isVisible: boolean;
    isRemovedVisible: boolean;
};

function playerGroups(options: PrintOptions, t: Translate): PlayerGroup[] {
    const { showAll, showGd, showSportQuota } = options;
    const isInCategory = (category: string) => (player: TeamMemberRow) =>
        normalizePlayerCategory(player.member?.player_category) === category;

    return [
        {
            key: 'all',
            title: t('Active players'),
            removedTitle: t('Removed players'),
            includes: () => true,
            isVisible: showAll,
            isRemovedVisible: showAll,
        },
        {
            key: 'gd',
            title: t('GD players'),
            removedTitle: t('Removed GD players'),
            includes: isInCategory('GD'),
            isVisible: showGd,
            isRemovedVisible: showGd && !showAll,
        },
        {
            key: 'sport_quota',
            title: t('Sport quota players'),
            removedTitle: t('Removed sports quota players'),
            includes: isInCategory('SPORTS_QUOTA'),
            isVisible: showSportQuota,
            isRemovedVisible: showSportQuota && !showAll,
        },
    ];
}

/** The active and removed tables of a group show the same columns. */
function groupSections(
    group: PlayerGroup,
    report: TeamPrintReport,
    context: PlayerTableContext,
): { active: string; removed: string } {
    const { t } = context;
    const active = report.members.filter(group.includes);
    const removed = report.removedMembers.filter(group.includes);
    const showLeftOn = [...active, ...removed].some(
        (player) => leftOnText(player, context.selectedSessionId) !== '',
    );

    return {
        active: playerSection(
            {
                key: group.key,
                heading: `<h2>${group.title}</h2>`,
                emptyMessage: t('No players in this session.'),
                players: active,
                showLeftOn,
                isVisible: group.isVisible,
            },
            context,
        ),
        removed: playerSection(
            {
                key: `removed-${group.key}`,
                heading: `<h3>${group.removedTitle}</h3>`,
                emptyMessage: t('No removed players in this session.'),
                players: removed,
                showLeftOn,
                isVisible: group.isRemovedVisible,
            },
            context,
        ),
    };
}

function inchargeLine(team: PrintTeam, ranks: RankOption[]): string {
    const name = team.current_incharge_name || team.in_charge;
    const rank = rankLabel(team.current_incharge_rank, ranks);

    return [
        rank && name ? `${rank} ${name}` : name,
        team.current_incharge_designation,
        team.current_incharge_pno,
        team.current_incharge_mobile,
    ]
        .map((part) => part?.trim())
        .filter(Boolean)
        .join(' | ');
}

/** The roster of one team: its details, coaches, players and removed players. */
export function teamReport(
    report: TeamPrintReport,
    options: PrintOptions,
    context: PlayerTableContext,
): string {
    const { team, members, removedMembers, coaches } = report;
    const { ranks, t } = context;
    const groups = playerGroups(options, t).map((group) =>
        groupSections(group, report, context),
    );
    const removedSections =
        options.showRemoved && removedMembers.length > 0
            ? groups.map((group) => group.removed).join('')
            : '';

    return `
        <section class="team-block">
            <header class="team-head">
                <h2>${escapeHtml(team.name)}</h2>
                <p class="meta">${t('Sport')}: ${escapeHtml(team.sport?.name)}</p>
                <p class="meta">${t('Location')}: ${escapeHtml(team.location_label)}</p>
                <p class="meta">${t('Total members')}: ${members.length + removedMembers.length}</p>
                <p class="meta"><strong>${t('Team prabhari')}</strong>: ${escapeHtml(inchargeLine(team, ranks) || t('Not assigned'))}</p>
            </header>
            ${coachesSection(coaches, options.showCoaches, t)}
            ${groups.map((group) => group.active).join('')}
            ${removedSections}
        </section>`;
}
