import { usePage } from '@inertiajs/react';
import { DetailItem } from '@/components/shared/detail-item';
import {
    DetailCard,
    DetailGrid,
    DetailSection,
} from '@/components/shared/detail-section';
import { SportCards } from '@/components/shared/sport-cards';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { playerCategoryLabel } from '@/lib/player-category';
import { resolveRankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from './helpers';
import type { Member } from './types';

function HomeDistrict({ district }: { district: Member['home_district'] }) {
    const { t } = useTranslation();

    if (!district?.name) {
        return '—';
    }

    return (
        <span className="inline-flex items-center gap-1.5">
            <span>{district.name}</span>
            {district.is_other && (
                <Badge
                    variant="outline"
                    className="border-muted-foreground/30 px-1.5 py-0 text-[10px] font-normal text-muted-foreground"
                >
                    {t('Out of State')}
                </Badge>
            )}
        </span>
    );
}

function ServiceDetails({
    member,
    ranks,
}: {
    member: Member;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    return (
        <DetailGrid>
            <DetailItem
                label={t('PNO')}
                value={
                    member.pno && (
                        <span className="font-mono">{member.pno}</span>
                    )
                }
            />
            <DetailItem
                label={t('Current status')}
                value={
                    <Badge variant="outline">
                        {statusLabel(member.current_status, t)}
                    </Badge>
                }
            />
            <DetailItem
                label={t('Rank')}
                value={resolveRankLabel(member.rank, ranks, locale)}
            />
            <DetailItem
                label={t('Initial rank')}
                value={resolveRankLabel(member.initial_rank, ranks, locale)}
            />
            <DetailItem
                label={t('Joining date')}
                value={formatDate(member.joining_date)}
            />
            <DetailItem
                label={t('Promotion date')}
                value={formatDate(member.promotion_date)}
            />
            <DetailItem label={t('Unit')} value={member.current_unit?.name} />
            <DetailItem
                label={t('Posting district')}
                value={member.posting_district?.name}
            />
            <DetailItem
                label={t('Category')}
                value={playerCategoryLabel(member.player_category, t)}
            />
            <DetailItem label={t('Level')} value={t(member.player_level)} />
            <DetailItem
                label={t('Team since')}
                value={formatDate(member.team_since)}
            />
        </DetailGrid>
    );
}

export function OverviewTab({
    member,
    ranks,
}: {
    member: Member;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();

    return (
        <DetailCard>
            <DetailSection title={t('Identity')}>
                <DetailGrid>
                    <DetailItem label={t('Name')} value={member.full_name} />
                    <DetailItem
                        label={t('English name')}
                        value={member.full_name_normalized}
                    />
                    <DetailItem
                        label={t("Father's name")}
                        value={member.father_name}
                    />
                    <DetailItem
                        label={t('Gender')}
                        value={genderLabel(member.gender, t)}
                    />
                    <DetailItem
                        label={t('Date of birth')}
                        value={formatDate(member.dob)}
                    />
                    <DetailItem
                        label={t('Blood group')}
                        value={member.blood_group}
                    />
                    <DetailItem label={t('Caste')} value={member.caste} />
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Contact')}>
                <DetailGrid>
                    <DetailItem label={t('Mobile')} value={member.mobile} />
                    <DetailItem
                        label={t('Home district')}
                        value={<HomeDistrict district={member.home_district} />}
                    />
                    <DetailItem
                        label={t('Home address')}
                        value={member.home_address}
                        wide
                    />
                </DetailGrid>
            </DetailSection>

            <DetailSection title={t('Service')}>
                <ServiceDetails member={member} ranks={ranks} />
            </DetailSection>

            <DetailSection title={t('Sports')}>
                <SportCards
                    sports={member.playable_sports.map((sport) => ({
                        id: sport.id,
                        name: sport.name,
                        details: [
                            {
                                label: t('Role / position'),
                                value: sport.role,
                            },
                            { label: t('Position'), value: sport.position },
                            {
                                label: t('Sport event'),
                                value: sport.sport_event,
                            },
                            { label: t('Weight'), value: sport.weight },
                            { label: t('Notes'), value: sport.notes },
                        ],
                    }))}
                />
            </DetailSection>

            <DetailSection title={t('Notes')}>
                <DetailGrid>
                    <DetailItem
                        label={t('Other notes')}
                        value={member.other_notes}
                        wide
                    />
                </DetailGrid>
            </DetailSection>
        </DetailCard>
    );
}
