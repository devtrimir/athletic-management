import { useTranslation } from '@/hooks/use-translation';
import { genderLabel } from '@/lib/coach';
import { formatDate, formatDateRange } from '@/lib/dates';
import { DetailField, DetailSection, ViewAllButton } from './detail-section';
import type { MedalBenefit, MedalRow } from './types';

type SectionProps = { row: MedalRow; onViewAll: () => void };

export function CompetitionSection({ row, onViewAll }: SectionProps) {
    const { t } = useTranslation();
    const { tournament } = row;

    return (
        <DetailSection
            title={t('Competition')}
            action={
                <ViewAllButton
                    label={t('All in tournament')}
                    onClick={onViewAll}
                />
            }
        >
            <DetailField label={t('Tournament')} value={tournament.name} full />
            <DetailField label={t('Venue')} value={tournament.venue} full />
            <DetailField label={t('Tier')} value={tournament.tier_label} />
            <DetailField label={t('Session')} value={row.session_name} />
            <DetailField
                label={t('Dates')}
                value={formatDateRange(
                    tournament.date_from,
                    tournament.date_to,
                    ' - ',
                    '',
                )}
            />
        </DetailSection>
    );
}

export function EventSection({ row, onViewAll }: SectionProps) {
    const { t } = useTranslation();
    const { event } = row;

    return (
        <DetailSection
            title={t('Event')}
            action={
                <ViewAllButton label={t('All in event')} onClick={onViewAll} />
            }
        >
            <DetailField label={t('Sport')} value={row.sport.name} />
            <DetailField label={t('Event')} value={event.name} />
            <DetailField label={t('Discipline')} value={event.discipline} />
            <DetailField
                label={t('Weight category')}
                value={event.weight_category}
            />
            <DetailField label={t('Gender class')} value={event.gender_class} />
        </DetailSection>
    );
}

export function AthleteSection({
    row,
    rank,
    onViewAll,
}: SectionProps & { rank: string }) {
    const { t } = useTranslation();
    const { member } = row;

    return (
        <DetailSection
            title={t('Athlete')}
            action={
                // An athlete's medals are looked up by PNO.
                member.pno && (
                    <ViewAllButton
                        label={t('All medals')}
                        onClick={onViewAll}
                    />
                )
            }
        >
            <DetailField label={t('PNO')} value={member.pno} />
            <DetailField label={t('Rank')} value={rank} />
            <DetailField
                label={t('Gender')}
                value={genderLabel(member.gender, t)}
            />
            <DetailField label={t('Name')} value={member.full_name} full />
            <DetailField label={t('Posting')} value={member.unit_name} full />
        </DetailSection>
    );
}

export function ResultSection({ row }: { row: MedalRow }) {
    const { t } = useTranslation();

    return (
        <DetailSection title={t('Result')}>
            <DetailField label={t('Medal')} value={t(row.medal_type)} />
            <DetailField
                label={t('Position')}
                value={row.position?.toString()}
            />
            <DetailField label={t('Remarks')} value={row.remarks} full />
        </DetailSection>
    );
}

export function BenefitSection({
    benefit,
    rankName,
}: {
    benefit: MedalBenefit;
    rankName: (rank: string | null) => string;
}) {
    const { t } = useTranslation();

    return (
        <DetailSection title={t('Benefit')}>
            <DetailField
                label={t('Benefit type')}
                value={t(benefit.benefit_type)}
            />
            <DetailField
                label={t('Benefit date')}
                value={formatDate(benefit.benefit_date)}
            />
            <DetailField
                label={t('Order reference')}
                value={benefit.order_reference}
            />
            <DetailField label={t('Cash amount')} value={benefit.cash_amount} />
            <DetailField
                label={t('Promoted from')}
                value={rankName(benefit.promoted_from_rank)}
            />
            <DetailField
                label={t('Promoted to')}
                value={rankName(benefit.promoted_to_rank)}
            />
            <DetailField label={t('Remarks')} value={benefit.remarks} full />
        </DetailSection>
    );
}
