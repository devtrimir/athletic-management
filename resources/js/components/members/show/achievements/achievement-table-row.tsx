import { RecordButton } from '@/components/events/show/record/record-button';
import { MedalBadge } from '@/components/shared/medal-badge';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import { eventClassLabel } from '../helpers';
import { eventBadgeClass } from './achievement-badges';
import { benefitTypes, prizeMoney } from './achievement-groups';
import type {
    AchievementPreviewTarget,
    AchievementRow,
    ParticipationEntry,
    PromotionRow,
} from './types';

export function AchievementTableRow({
    serial,
    session,
    participation,
    promotions,
    paidPromotions,
    highlighted,
    onPreview,
    onRecord,
}: AchievementRow & {
    serial: number;
    promotions: PromotionRow[];
    /** Promotions whose cash amount is shown on this row and nowhere else. */
    paidPromotions: PromotionRow[];
    highlighted: boolean;
    onPreview: (target: AchievementPreviewTarget) => void;
    /** Left out for those who may only see records. */
    onRecord?: (participation: ParticipationEntry) => void;
}) {
    const { t } = useTranslation();
    const { tournament, event, team, achievement } = participation;
    const benefits = benefitTypes(achievement?.benefits, promotions);

    return (
        <TableRow
            id={
                achievement?.id
                    ? `achievement-${achievement.id}`
                    : `participation-${participation.id}`
            }
            className={
                highlighted
                    ? 'scroll-mt-28 bg-amber-50/80 ring-1 ring-amber-300 ring-inset dark:bg-amber-950/20 dark:ring-amber-700'
                    : undefined
            }
        >
            <TableCell>{serial}</TableCell>
            <TableCell>
                <div className="space-y-1">
                    <button
                        type="button"
                        className="block text-left font-medium hover:underline"
                        onClick={() =>
                            onPreview({
                                kind: 'tournament',
                                tournament,
                                session,
                            })
                        }
                    >
                        {tournament.name}
                    </button>
                    <p className="text-xs text-muted-foreground">
                        {team?.name}
                    </p>
                </div>
            </TableCell>
            <TableCell>{session.name}</TableCell>
            <TableCell>{tournament.venue ?? '—'}</TableCell>
            <TableCell>
                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            className="text-left font-medium hover:underline"
                            onClick={() =>
                                onPreview({
                                    kind: 'event',
                                    tournament,
                                    event,
                                    session,
                                })
                            }
                        >
                            {event.name}
                        </button>
                        <span
                            className={eventBadgeClass(
                                event.event_type === 'team'
                                    ? 'team'
                                    : 'individual',
                            )}
                        >
                            {event.event_type === 'team'
                                ? t('Team')
                                : t('Individual')}
                        </span>
                    </div>
                    {event.discipline ? (
                        <p className="text-xs text-muted-foreground">
                            {event.discipline}
                        </p>
                    ) : null}
                    {event.weight_category ? (
                        <p className="text-xs text-muted-foreground">
                            {event.weight_category}
                        </p>
                    ) : null}
                </div>
            </TableCell>
            <TableCell>
                {formatDateRange(
                    tournament.date_from,
                    tournament.date_to,
                    ' - ',
                    t('No date'),
                )}
            </TableCell>
            <TableCell>{eventClassLabel(event.gender_class, t)}</TableCell>
            <TableCell className="text-center">
                {achievement?.medal_type ? (
                    <MedalBadge medal={achievement.medal_type} />
                ) : (achievement?.position ?? participation.position) ? (
                    <span className={eventBadgeClass('medal')}>
                        #{achievement?.position ?? participation.position}
                    </span>
                ) : (
                    <span className={eventBadgeClass('medal')}>
                        {t('No medal')}
                    </span>
                )}
            </TableCell>
            <TableCell className="text-center">
                {achievement?.medal_type ? (
                    <RecordButton
                        record={participation.event_record}
                        onClick={onRecord && (() => onRecord(participation))}
                    />
                ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                )}
            </TableCell>
            <TableCell>
                {benefits.length ? (
                    <div className="space-y-1">
                        <div className="flex flex-wrap gap-1.5">
                            {benefits.map((benefitType, index) => (
                                <span
                                    key={`${participation.id}-benefit-${index}`}
                                    className={eventBadgeClass('benefit')}
                                >
                                    {t(benefitType)}
                                </span>
                            ))}
                        </div>
                        {prizeMoney(achievement?.benefits, paidPromotions).map(
                            (amount, index) => (
                                <div
                                    key={`${participation.id}-amount-${index}`}
                                    className="text-xs font-medium text-foreground"
                                >
                                    {amount}
                                </div>
                            ),
                        )}
                    </div>
                ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                )}
            </TableCell>
        </TableRow>
    );
}
