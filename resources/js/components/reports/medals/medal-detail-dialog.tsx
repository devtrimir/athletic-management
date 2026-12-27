import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import { MedalHero } from './medal-hero';
import {
    AthleteSection,
    BenefitSection,
    CompetitionSection,
    EventSection,
    ResultSection,
} from './medal-sections';
import { RelatedMedalsDialog } from './related/related-medals-dialog';
import type { MedalRow } from './types';

type Props = {
    row: MedalRow | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    ranks: RankOption[];
};

/** Everything about one medal of the report. */
export function MedalDetailDialog({ row, open, onOpenChange, ranks }: Props) {
    const { locale } = usePage().props;
    const [related, setRelated] = useState<RelatedList | null>(null);

    if (!row) {
        return null;
    }

    const rankName = (rank: string | null) =>
        resolveRankLabel(rank, ranks, locale);
    const memberRank = rankName(row.member.rank);

    return (
        <>
            <RelatedMedalsDialogs
                row={row}
                opened={related}
                onOpenedChange={setRelated}
                ranks={ranks}
            />
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    className="max-w-2xl gap-0 overflow-hidden p-0"
                    aria-describedby={undefined}
                >
                    <MedalHero row={row} rank={memberRank} />
                    <div className="max-h-[60vh] space-y-3 overflow-y-auto p-4">
                        <CompetitionSection
                            row={row}
                            onViewAll={() => setRelated('tournament')}
                        />
                        <EventSection
                            row={row}
                            onViewAll={() => setRelated('event')}
                        />
                        <AthleteSection
                            row={row}
                            rank={memberRank}
                            onViewAll={() => setRelated('athlete')}
                        />
                        <ResultSection row={row} />
                        {row.benefits.map((benefit) => (
                            <BenefitSection
                                key={benefit.id}
                                benefit={benefit}
                                rankName={rankName}
                            />
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

type RelatedList = 'tournament' | 'event' | 'athlete';

function RelatedMedalsDialogs({
    row,
    opened,
    onOpenedChange,
    ranks,
}: {
    row: MedalRow;
    opened: RelatedList | null;
    onOpenedChange: (list: RelatedList | null) => void;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const tournamentId = String(row.tournament.id);

    const dialogProps = (list: RelatedList) => ({
        open: opened === list,
        onOpenChange: (open: boolean) => onOpenedChange(open ? list : null),
        ranks,
    });

    return (
        <>
            <RelatedMedalsDialog
                {...dialogProps('tournament')}
                title={row.tournament.name}
                description={t('All medal records from this tournament')}
                query={{ tournament_id: tournamentId }}
            />
            <RelatedMedalsDialog
                {...dialogProps('event')}
                title={[row.sport.name, row.event.name]
                    .filter(Boolean)
                    .join(' – ')}
                description={t('All medal records for this event')}
                query={{
                    tournament_id: tournamentId,
                    event_id: String(row.event.id),
                }}
            />
            <RelatedMedalsDialog
                {...dialogProps('athlete')}
                title={row.member.full_name}
                description={t('All medal records for this athlete')}
                query={{ member_ids: [String(row.member.id)] }}
            />
        </>
    );
}
