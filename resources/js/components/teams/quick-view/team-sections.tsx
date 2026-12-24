import { usePage } from '@inertiajs/react';
import { InfoRow } from '@/components/shared/info-row';
import { QuickViewSection } from '@/components/shared/quick-view-section';
import { useTranslation } from '@/hooks/use-translation';
import { playerNameWithRank } from './player-name';
import { RosterSection } from './roster-section';
import type { PreviewCoach, PreviewPlayer, TeamPreview } from './types';

/** Team details, then its players and coaches. */
export function TeamSections({ data }: { data: TeamPreview }) {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };
    const pno = {
        heading: t('PNO'),
        className: 'font-mono text-xs',
        value: (person: PreviewCoach) => person.pno ?? '—',
    };
    const role = {
        heading: t('Role'),
        className: 'text-xs',
        value: (person: PreviewCoach) => t(person.role),
    };
    const session = {
        heading: t('Session'),
        className: 'text-xs',
        value: (person: PreviewCoach) => person.session_name ?? '—',
    };
    const playerName = {
        heading: t('Name'),
        className: 'font-medium',
        value: (player: PreviewPlayer) =>
            playerNameWithRank(player, data.ranks, locale),
    };
    const coachName = {
        heading: t('Name'),
        className: 'font-medium',
        value: (coach: PreviewCoach) => coach.full_name ?? '—',
    };

    return (
        <>
            <QuickViewSection title={t('Team info')}>
                <InfoRow label={t('In-charge')} value={data.in_charge} />
                <InfoRow label={t('Location')} value={data.location_label} />
                <InfoRow
                    label={t('Status')}
                    value={data.is_active ? t('Active') : t('Inactive')}
                />
            </QuickViewSection>
            <RosterSection
                title={t('Players')}
                people={data.members}
                columns={[pno, playerName, role, session]}
            />
            <RosterSection
                title={t('Coaches')}
                people={data.coaches}
                columns={[coachName, pno, role, session]}
            />
        </>
    );
}
