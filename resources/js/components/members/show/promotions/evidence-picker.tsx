import { Search, Trophy, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { SelectedEvidence } from './selected-evidence';
import { TournamentEvidenceCard } from './tournament-evidence-card';
import type { PromotionForm } from './use-promotion-form';

/** Chooses the tournament events that justify the promotion or reward. */
export function EvidencePicker({
    promotionForm,
}: {
    promotionForm: PromotionForm;
}) {
    const { t } = useTranslation();
    const { isReward, options, tournamentGroups, selected, setEventsSelected } =
        promotionForm;

    return (
        <div className="space-y-3.5 rounded-lg border bg-card p-4 shadow-2xs">
            <div className="flex flex-col gap-2 border-b pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Trophy className="size-4 shrink-0 text-amber-500" />
                        <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                            {t('Supporting tournament evidence')}
                        </span>
                        <span className="font-bold text-destructive">*</span>
                        {selected.length > 0 && (
                            <Badge
                                variant="default"
                                className="h-5 px-1.5 text-[11px] font-semibold"
                            >
                                {selected.length} {t('selected')}
                            </Badge>
                        )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {isReward
                            ? t(
                                  'Select verified tournament achievements that justify this cash reward.',
                              )
                            : t(
                                  'Select verified tournament achievements that justify this rank promotion.',
                              )}
                    </p>
                </div>
                <EvidenceFilters promotionForm={promotionForm} />
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
                {tournamentGroups.length === 0 ? (
                    <NoEvidence hasOptions={options.length > 0} />
                ) : (
                    tournamentGroups.map((group) => (
                        <TournamentEvidenceCard
                            key={group.tournamentId}
                            group={group}
                            selected={selected}
                            onSelect={setEventsSelected}
                        />
                    ))
                )}
            </div>

            <SelectedEvidence promotionForm={promotionForm} />
        </div>
    );
}

function EvidenceFilters({ promotionForm }: { promotionForm: PromotionForm }) {
    const { t } = useTranslation();
    const { sessions, sessionId, setSessionId, search, setSearch } =
        promotionForm;

    return (
        <div className="flex items-center gap-2">
            <Select value={sessionId} onValueChange={setSessionId}>
                <SelectTrigger className="h-8 w-36 text-xs">
                    <SelectValue placeholder={t('Session')} />
                </SelectTrigger>
                <SelectContent>
                    {sessions.map((session) => (
                        <SelectItem
                            key={session.id}
                            value={session.id}
                            className="text-xs"
                        >
                            {session.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <div className="relative w-44 sm:w-56">
                <Search className="absolute top-2.5 left-2.5 size-3 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder={t('Search events, medals…')}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-8 pr-7 pl-7 text-xs"
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                    >
                        <X className="size-3.5" />
                    </button>
                )}
            </div>
        </div>
    );
}

function NoEvidence({ hasOptions }: { hasOptions: boolean }) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed bg-muted/10 p-8 text-center">
            <Trophy className="mb-2 size-8 text-muted-foreground/40" />
            <p className="text-xs font-medium text-muted-foreground">
                {hasOptions
                    ? t('No events matching search.')
                    : t(
                          'No eligible tournament events or achievements found in this session.',
                      )}
            </p>
            {!hasOptions && (
                <p className="mt-1 text-[11px] text-muted-foreground/80">
                    {t(
                        "Try selecting All sessions to view the member's complete career history.",
                    )}
                </p>
            )}
        </div>
    );
}
