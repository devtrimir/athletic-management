import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import * as MemberController from '@/actions/App/Http/Controllers/MemberController';
import * as TournamentController from '@/actions/App/Http/Controllers/TournamentController';
import { MedalBadge } from '@/components/shared/medal-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { resolveRankLabel } from '@/lib/ranks';
import type { AchievementRow } from './types';

/** Everything about one achievement; open while there is a row. */
export function AchievementDialog({
    row,
    ranks,
    onClose,
}: {
    row: AchievementRow | null;
    ranks: RankOption[];
    onClose: () => void;
}) {
    const { t } = useTranslation();

    return (
        <Dialog open={row !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('Achievement History')}</DialogTitle>
                </DialogHeader>
                {row && <AchievementDetails row={row} ranks={ranks} />}
            </DialogContent>
        </Dialog>
    );
}

function AchievementDetails({
    row: { member, tournament, event, session, medal_type: medal },
    ranks,
}: {
    row: AchievementRow;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const rank = resolveRankLabel(member.rank, ranks, locale);

    return (
        <div className="space-y-4 text-sm">
            <Section title={t('Member')}>
                <p className="text-base">{member.full_name}</p>
                <DetailLine
                    values={[
                        member.pno && `${t('PNO')}: ${member.pno}`,
                        rank && `${t('Rank')}: ${rank}`,
                    ]}
                />
                <DetailLink
                    href={MemberController.show.url(member.id)}
                    label={t('View profile')}
                />
            </Section>
            <Section title={t('Tournament')}>
                <p>{tournament.name}</p>
                <DetailLine
                    values={[
                        tournament.tier_label,
                        tournament.sport_name,
                        tournament.date_from,
                    ]}
                />
                <DetailLink
                    href={TournamentController.show.url(tournament.id)}
                    label={t('View')}
                />
            </Section>
            <Section title={t('Event')}>
                <p>{event.name}</p>
                <DetailLine values={[event.discipline, session.name]} />
            </Section>
            <Section title={t('Achievement')}>
                <div className="flex items-center gap-2">
                    <MedalBadge medal={medal} />
                </div>
            </Section>
        </div>
    );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="space-y-1">
            <p className="font-semibold">{title}</p>
            {children}
        </div>
    );
}

function DetailLine({ values }: { values: (string | null)[] }) {
    return (
        <p className="text-muted-foreground">
            {values.filter(Boolean).join(' · ')}
        </p>
    );
}

function DetailLink({ href, label }: { href: string; label: string }) {
    return (
        <Button asChild variant="link" size="sm" className="h-auto p-0">
            <Link href={href}>{label} →</Link>
        </Button>
    );
}
