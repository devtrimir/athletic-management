import { GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import type { FilterOption } from '@/lib/filter-option';
import { genderLabel } from '@/lib/gender';
import { statusLabel } from '@/lib/service-status';
import { cn } from '@/lib/utils';
import type { ParticipantCandidate } from '../types';

export function CandidateCard({
    candidate,
    levels,
    selected,
    onToggle,
}: {
    candidate: ParticipantCandidate;
    levels: FilterOption[];
    selected: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const level = levels.find(({ value }) => value === candidate.player_level);
    const details = [
        genderLabel(candidate.gender, t),
        t(candidate.player_category),
        level?.label ?? t(candidate.player_level),
        statusLabel(candidate.current_status, t),
    ];

    return (
        <label
            className={cn(
                'flex cursor-pointer items-start gap-3 rounded-md border px-3 py-3 transition-colors',
                selected
                    ? 'border-sky-300 bg-sky-50/80 ring-1 ring-sky-200 dark:border-sky-800 dark:bg-sky-950/30 dark:ring-sky-900'
                    : 'border-border bg-background hover:border-sky-200 hover:bg-sky-50/40 dark:hover:border-sky-900 dark:hover:bg-sky-950/20',
            )}
        >
            <Checkbox
                className="mt-0.5"
                checked={selected}
                onCheckedChange={onToggle}
            />
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-base leading-5 font-semibold">
                        {candidate.full_name}
                    </span>
                    {candidate.pno && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                            {candidate.pno}
                        </span>
                    )}
                    <RoleBadge candidate={candidate} selected={selected} />
                </div>
                <div className="mt-1 space-y-1 text-sm text-muted-foreground">
                    <p className="truncate">
                        {details.filter(Boolean).join(' · ')}
                    </p>
                    {candidate.sport_event && (
                        <p className="truncate">
                            <span className="font-medium text-foreground">
                                {t('Event / discipline')}:
                            </span>{' '}
                            {candidate.sport_event}
                        </p>
                    )}
                </div>
            </div>
        </label>
    );
}

function RoleBadge({
    candidate: { role, is_coach },
    selected,
}: {
    candidate: ParticipantCandidate;
    selected: boolean;
}) {
    const { t } = useTranslation();

    if (is_coach) {
        return (
            <Badge
                variant="outline"
                className="border-amber-300 bg-amber-50 text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
                <GraduationCap className="mr-1 inline h-3 w-3" />
                {role === 'PLAYER_COACH' ? t('Player-Coach') : t('Coach')}
            </Badge>
        );
    }

    return (
        <Badge
            variant={selected ? 'secondary' : 'outline'}
            className={cn(
                'text-[11px]',
                selected &&
                    'border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800 dark:bg-sky-900 dark:text-sky-100',
            )}
        >
            {t(role)}
        </Badge>
    );
}
