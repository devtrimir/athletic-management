import { ExternalLink } from 'lucide-react';
import { show as showEvent } from '@/actions/App/Http/Controllers/EventController';
import { show as showTournament } from '@/actions/App/Http/Controllers/TournamentController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateRange } from '@/lib/dates';
import { eventClassLabel } from '../helpers';
import type { AchievementPreviewTarget } from './types';

export function AchievementPreviewDialog({
    target,
    onClose,
}: {
    target: AchievementPreviewTarget | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const previewUrl =
        target?.kind === 'tournament'
            ? showTournament.url(target.tournament.id)
            : target?.kind === 'event'
              ? showEvent.url({
                    tournament: target.tournament.id,
                    event: target.event.id,
                })
              : null;

    return (
        <Dialog
            open={target !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-lg" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>
                        {target?.kind === 'tournament'
                            ? t('Tournament details')
                            : t('Event details')}
                    </DialogTitle>
                </DialogHeader>

                {target ? (
                    <div className="space-y-4 text-sm">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground">
                                    {t('Session')}
                                </p>
                                <p>{target.session.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground">
                                    {t('Tier / Level')}
                                </p>
                                <p>
                                    {target.tournament.tier_code ??
                                        t('Unknown')}
                                </p>
                            </div>
                            <div className="space-y-1 sm:col-span-2">
                                <p className="text-xs font-medium text-muted-foreground">
                                    {t('Tournament')}
                                </p>
                                <p>{target.tournament.name}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground">
                                    {t('Venue')}
                                </p>
                                <p>{target.tournament.venue ?? '—'}</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-xs font-medium text-muted-foreground">
                                    {t('Date')}
                                </p>
                                <p>
                                    {formatDateRange(
                                        target.tournament.date_from,
                                        target.tournament.date_to,
                                        ' - ',
                                        t('No date'),
                                    )}
                                </p>
                            </div>
                            {target.kind === 'event' ? (
                                <>
                                    <div className="space-y-1 sm:col-span-2">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t('Event')}
                                        </p>
                                        <p>{target.event.name}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t('Discipline')}
                                        </p>
                                        <p>{target.event.discipline ?? '—'}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t('Gender')}
                                        </p>
                                        <p>
                                            {eventClassLabel(
                                                target.event.gender_class,
                                                t,
                                            )}
                                        </p>
                                    </div>
                                    <div className="space-y-1 sm:col-span-2">
                                        <p className="text-xs font-medium text-muted-foreground">
                                            {t('Event type')}
                                        </p>
                                        <p>
                                            {target.event.weight_category ??
                                                '—'}
                                        </p>
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </div>
                ) : null}

                <DialogFooter>
                    <Button variant="outline" onClick={() => onClose()}>
                        {t('Close')}
                    </Button>
                    {previewUrl ? (
                        <Button asChild>
                            <a
                                href={previewUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                <ExternalLink className="mr-1.5 h-4 w-4" />
                                {t('Open in new tab')}
                            </a>
                        </Button>
                    ) : null}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
