import { coachRoleLabel } from '@/lib/coach';
import { escapeHtml } from '@/lib/escape-html';
import type { CoachAssignmentRow } from '../show/types';
import type { Translate } from './types';

function coachRow(
    assignment: CoachAssignmentRow,
    index: number,
    t: Translate,
): string {
    const { coach, role, session } = assignment;

    return `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHtml(coach?.full_name)}</td>
            <td>${escapeHtml(coach?.pno)}</td>
            <td>${escapeHtml(coach?.sport_profile?.sport_event?.trim())}</td>
            <td>${escapeHtml(coachRoleLabel(role, t))}</td>
            <td>${escapeHtml(session?.name.trim())}</td>
        </tr>`;
}

export function coachesSection(
    coaches: CoachAssignmentRow[],
    isVisible: boolean,
    t: Translate,
): string {
    const rows = coaches
        .map((assignment, index) => coachRow(assignment, index, t))
        .join('');
    const emptyRow = `<tr><td colspan="6" class="muted">${t('No coaches assigned in this session.')}</td></tr>`;

    return `
        <section class="sheet" data-print-section="coaches" style="display:${isVisible ? 'block' : 'none'}">
            <h2>${t('Coaches')}</h2>
            <div class="table-wrap">
                <table class="coach-table">
                    <thead>
                        <tr>
                            <th class="num">${t('S.No.')}</th>
                            <th>${t('Name')}</th>
                            <th>${t('PNO')}</th>
                            <th>${t('Event / Weight')}</th>
                            <th>${t('Role')}</th>
                            <th>${t('Session')}</th>
                        </tr>
                    </thead>
                    <tbody>${rows || emptyRow}</tbody>
                </table>
            </div>
        </section>`;
}
