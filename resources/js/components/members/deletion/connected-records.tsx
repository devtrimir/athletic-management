import { AlertTriangle, UserMinus, Users } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { ImpactNotice } from './impact-notice';
import type { DeletionImpact } from './types';

/** Current teams, coach link and coaching that the deletion will end. */
export function ConnectedRecords({ impact }: { impact: DeletionImpact }) {
    const { t } = useTranslation();
    const teams = impact.active_teams;
    const linkedCoach = impact.summary.linked_coach;
    const coachingCount = impact.active_external_coaching.length;

    return (
        <>
            {teams.length > 0 && (
                <ImpactNotice
                    tone="amber"
                    icon={Users}
                    title={`${t('Active Team Rosters')} (${teams.length})`}
                    outcome={t('Will be removed')}
                    description={t(
                        'The member will be marked as departed today from the following active squads:',
                    )}
                    className="space-y-1.5"
                >
                    <ul className="space-y-1 font-mono text-xs text-amber-900 dark:text-amber-200">
                        {teams.map((team, idx) => (
                            <li
                                key={idx}
                                className="flex items-center justify-between rounded bg-amber-100/50 px-2 py-1 dark:bg-amber-900/30"
                            >
                                <span>
                                    {team.name} ({team.sport || t('Sport')})
                                </span>
                                <span className="text-[11px] text-amber-700 dark:text-amber-400">
                                    {team.session}
                                </span>
                            </li>
                        ))}
                    </ul>
                </ImpactNotice>
            )}

            {linkedCoach && (
                <ImpactNotice
                    tone="sky"
                    icon={UserMinus}
                    title={t('Linked Coach Record')}
                    outcome={t('Will be unlinked')}
                    description={t(
                        'Coach profile :name (PNO: :pno) will remain in the system, but its link to this member will be safely severed.',
                    )
                        .replace(':name', linkedCoach.name)
                        .replace(':pno', linkedCoach.pno || '-')}
                />
            )}

            {coachingCount > 0 && (
                <ImpactNotice
                    tone="amber"
                    icon={AlertTriangle}
                    title={`${t('External Coaching Assignments')} (${coachingCount})`}
                    outcome={t('Will be concluded')}
                    description={t(
                        'Active external coaching programs will be marked as ended/cancelled.',
                    )}
                />
            )}
        </>
    );
}
