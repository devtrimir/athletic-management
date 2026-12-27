import { Search } from 'lucide-react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';
import { AthleteRow } from './athlete-row';
import type { AddMember } from './use-add-member';

function AthleteList({ addMember }: { addMember: AddMember }) {
    const { t } = useTranslation();
    const { athletes, loading, failed, isSelected, toggle } = addMember;

    if (loading) {
        return (
            <div className="space-y-2 p-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-3/4" />
            </div>
        );
    }

    if (athletes.length === 0 && failed) {
        return null;
    }

    if (athletes.length === 0) {
        return (
            <div className="py-6 text-center text-sm text-muted-foreground">
                <p>{t('No unassigned athletes found for this sport.')}</p>
                <p className="mt-1 text-xs text-muted-foreground/80">
                    {t('Try changing filters or use the manual search below.')}
                </p>
            </div>
        );
    }

    return athletes.map((athlete) => (
        <AthleteRow
            key={athlete.id}
            athlete={athlete}
            selected={isSelected(athlete)}
            onToggle={() => toggle(athlete)}
        />
    ));
}

/** Searchable list of the athletes who are in no team. */
export function AvailableAthletes({ addMember }: { addMember: AddMember }) {
    const { t } = useTranslation();
    const {
        athletes,
        loading,
        failed,
        allSelected,
        toggleAll,
        filters,
        changeFilters,
    } = addMember;

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">
                        {t('Available unassigned athletes')}
                    </Label>
                    <Badge
                        variant="secondary"
                        className="h-5 px-1.5 font-mono text-xs font-normal"
                    >
                        {athletes.length}
                    </Badge>
                </div>
                {athletes.length > 0 && (
                    <button
                        type="button"
                        onClick={toggleAll}
                        className="text-xs font-medium text-sky-600 hover:text-sky-800 hover:underline dark:text-sky-400 dark:hover:text-sky-300"
                    >
                        {allSelected ? t('Deselect all') : t('Select all')}
                    </button>
                )}
            </div>
            <div className="relative">
                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    type="search"
                    placeholder={t('Search by name, PNO, or code…')}
                    value={filters.search}
                    onChange={(event) =>
                        changeFilters({ search: event.target.value })
                    }
                    className="h-9 pl-8 text-sm"
                />
            </div>
            {failed && !loading && (
                <InputError message={t('The athletes could not be loaded.')} />
            )}
            <div className="max-h-52 divide-y divide-border/40 overflow-y-auto rounded-lg border border-border/70 bg-card p-1 shadow-2xs">
                <AthleteList addMember={addMember} />
            </div>
        </div>
    );
}
