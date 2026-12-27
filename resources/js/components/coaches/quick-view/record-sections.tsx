import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { TableSection } from './table-section';
import type { CoachPreview } from './types';

export function CertificationsSection({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();
    const rows = data.certifications.map((certification) => ({
        id: certification.id,
        cells: [
            certification.name,
            certification.certificate_type,
            certification.issuer,
            formatDate(certification.issued_at),
        ],
    }));

    return (
        <TableSection
            title={t('Certifications')}
            headings={[t('Name'), t('Type'), t('Issuer'), t('Issued')]}
            groups={[{ rows }]}
        />
    );
}

export function SportsSection({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();
    const rows = data.sports.map((sport) => ({
        id: sport.id,
        cells: [
            sport.name,
            sport.is_primary ? t('Yes') : t('No'),
            sport.level,
            formatDate(sport.effective_from),
            formatDate(sport.effective_to),
        ],
    }));

    return (
        <TableSection
            title={t('Sports specialization')}
            headings={[
                t('Sport'),
                t('Primary'),
                t('Level'),
                t('From'),
                t('To'),
            ]}
            groups={[{ rows }]}
        />
    );
}

export function SpecialAchievementsSection({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();
    const rows = data.special_achievements.map((achievement) => ({
        id: achievement.id,
        cells: [
            achievement.title,
            achievement.achievement_type,
            formatDate(achievement.awarded_on),
            achievement.issuing_authority,
            achievement.place,
        ],
    }));

    return (
        <TableSection
            title={t('Special achievements')}
            headings={[
                t('Title'),
                t('Type'),
                t('Award date'),
                t('Issuing authority'),
                t('Place'),
            ]}
            groups={[{ rows }]}
        />
    );
}

export function AssignmentHistorySection({ data }: { data: CoachPreview }) {
    const { t } = useTranslation();
    const rows = data.assignment_history.map((assignment) => ({
        id: assignment.id,
        cells: [
            assignment.role,
            assignment.team_name,
            assignment.session_name,
            assignment.is_current ? t('Yes') : t('No'),
            formatDate(assignment.assigned_at),
            formatDate(assignment.removed_at),
            assignment.notes,
        ],
    }));

    return (
        <TableSection
            title={t('Assignment history')}
            headings={[
                t('Role'),
                t('Team'),
                t('Session'),
                t('Current'),
                t('Assigned'),
                t('Removed'),
                t('Notes'),
            ]}
            groups={[{ rows }]}
        />
    );
}
