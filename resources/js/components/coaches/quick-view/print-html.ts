import { achievementsByPeriod } from '@/lib/coach';
import { formatDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import { genderLabel } from '@/lib/gender';
import { printRow, printTable, printTableRow } from '@/lib/print-window';
import {
    legacyAchievementCells,
    legacyAchievementHeadings,
    memberAchievementCells,
    memberAchievementHeadings,
    playingAchievementsTitle,
    teamStatusLabel,
} from './helpers';
import type { CoachPreview, Translate } from './types';

const PRINT_STYLES = `
        body{font-family:Arial,sans-serif;padding:20px;font-size:13px;color:#111}
        h1{font-size:18px;margin:0 0 2px}
        h2{font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:.05em;color:#555;margin:14px 0 4px;border-bottom:1px solid #ddd;padding-bottom:2px}
        .header{border-bottom:2px solid #333;padding-bottom:10px;margin-bottom:4px}
        .meta{font-size:12px;color:#555;font-family:monospace}
        .row{display:grid;grid-template-columns:150px 1fr;gap:4px;padding:1px 0}
        .label{color:#555}.val{font-weight:500}
        table{width:100%;border-collapse:collapse;margin-top:4px}
        th{background:#f0f0f0;text-align:left;padding:4px 8px;font-size:12px;border:1px solid #ccc}
        td{padding:4px 8px;border:1px solid #ccc;font-size:12px}
        @media print{@page{margin:1cm}}
    `;

const GROUP_STYLE =
    'background:#f0f0f0;font-weight:bold;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:#555';

function certificationsTable(data: CoachPreview, t: Translate): string {
    const rows = data.certifications.map((certification) =>
        printTableRow([
            certification.name,
            certification.certificate_type,
            certification.issuer,
            formatDate(certification.issued_at),
        ]),
    );

    return printTable(
        t('Certifications'),
        [t('Name'), t('Type'), t('Issuer'), t('Issued')],
        rows,
    );
}

function sportsTable(data: CoachPreview, t: Translate): string {
    const rows = data.sports.map((sport) =>
        printTableRow([
            sport.name,
            sport.level,
            sport.is_primary ? t('Primary') : t('Secondary'),
            formatDate(sport.effective_from),
            formatDate(sport.effective_to),
        ]),
    );

    return printTable(
        t('Sports'),
        [t('Sport'), t('Level'), t('Primary'), t('From'), t('To')],
        rows,
    );
}

function specialAchievementsTable(data: CoachPreview, t: Translate): string {
    const headings = [
        t('Title'),
        t('Type'),
        t('Award date'),
        t('Issuing authority'),
        t('Place'),
    ];
    const rows = data.special_achievements.map((achievement) =>
        printTableRow([
            achievement.title,
            achievement.achievement_type,
            formatDate(achievement.awarded_on),
            achievement.issuing_authority,
            achievement.place,
        ]),
    );

    return printTable(t('Special achievements'), headings, rows);
}

function playingAchievementsTable(data: CoachPreview, t: Translate): string {
    const title = playingAchievementsTitle(data.playing_achievements_source, t);

    if (data.playing_achievements_source === 'member') {
        const rows = data.playing_achievements.map((achievement) =>
            printTableRow(memberAchievementCells(achievement, t)),
        );

        return printTable(title, memberAchievementHeadings(t), rows);
    }

    const headings = legacyAchievementHeadings(t);
    const rows = achievementsByPeriod(data.playing_achievements, t).flatMap(
        ({ label, achievements }) => [
            `<tr><td colspan="${headings.length}" style="${GROUP_STYLE}">${escapeHtml(label)}</td></tr>`,
            ...achievements.map((achievement) =>
                printTableRow(legacyAchievementCells(achievement, t)),
            ),
        ],
    );

    return printTable(title, headings, rows);
}

function assignmentsTable(data: CoachPreview, t: Translate): string {
    const headings = [
        t('Role'),
        t('Team'),
        t('Session'),
        t('Current'),
        t('Assigned'),
        t('Removed'),
    ];
    const rows = data.assignment_history.map((assignment) =>
        printTableRow([
            assignment.role,
            assignment.team_name,
            assignment.session_name,
            assignment.is_current ? t('Current') : t('Historical'),
            formatDate(assignment.assigned_at),
            formatDate(assignment.removed_at),
        ]),
    );

    return printTable(t('Assignment History'), headings, rows);
}

function printHeader(data: CoachPreview, t: Translate): string {
    // The server sends the full name when a coach has no display name.
    const displayName =
        data.display_name && data.display_name !== data.full_name
            ? ` <small>(${escapeHtml(data.display_name)})</small>`
            : '';
    const profileStatus = data.coach_status
        ? `<p>${t('Profile status')}: ${escapeHtml(t(data.coach_status))}</p>`
        : '';
    const email = data.email
        ? `<p>${t('Email')}: ${escapeHtml(data.email)}</p>`
        : '';

    return `<div class="header">
        <h1>${escapeHtml(data.full_name)}${displayName}</h1>
        <span class="meta">${escapeHtml(data.pno)}</span>
        <p>${t('Team status')}: ${teamStatusLabel(data, t)}</p>
        ${profileStatus}
        ${email}
    </div>`;
}

export function buildPrintHtml(data: CoachPreview, t: Translate): string {
    return `<!DOCTYPE html><html><head>
    <meta charset="utf-8"><title>${escapeHtml(data.full_name)}</title>
    <style>${PRINT_STYLES}</style></head><body>
    ${printHeader(data, t)}
    <h2>${t('Contact')}</h2>
    ${printRow(t('Mobile'), data.mobile)}
    ${printRow(t('Date of birth'), formatDate(data.date_of_birth))}
    ${printRow(t('Gender'), genderLabel(data.gender, t))}
    ${printRow(t('Address'), data.address)}
    ${printRow(t('Bio'), data.bio)}
    ${certificationsTable(data, t)}
    ${sportsTable(data, t)}
    ${specialAchievementsTable(data, t)}
    ${playingAchievementsTable(data, t)}
    ${assignmentsTable(data, t)}
    </body></html>`;
}
