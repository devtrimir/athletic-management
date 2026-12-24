import { Search } from 'lucide-react';
import { FilterSelect } from '@/components/shared/filter-select';
import type { FilterOption } from '@/components/shared/filter-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { EMPTY_ROSTER_FILTER, isRosterFilterActive } from './roster-filter';
import type { RosterFilter } from './roster-filter';

/** Session, role and search filters shared by the players and coaches tabs. */
export function RosterFilterBar({
    filter,
    onChange,
    sessions,
    roles,
    resultCount,
}: {
    filter: RosterFilter;
    onChange: (filter: RosterFilter) => void;
    sessions: { id: number; name: string }[];
    roles: FilterOption[];
    resultCount: number;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap items-center gap-2">
            {sessions.length > 1 && (
                <FilterSelect
                    value={filter.session}
                    onChange={(session) => onChange({ ...filter, session })}
                    placeholder={t('Session')}
                    allLabel={t('All sessions')}
                    options={sessions.map((session) => ({
                        value: String(session.id),
                        label: session.name,
                    }))}
                    className="min-w-36"
                />
            )}
            <FilterSelect
                value={filter.role}
                onChange={(role) => onChange({ ...filter, role })}
                placeholder={t('Role')}
                allLabel={t('All roles')}
                options={roles}
                className="min-w-28"
            />
            <div className="relative min-w-44 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder={t('Search by name or PNO…')}
                    value={filter.search}
                    onChange={(event) =>
                        onChange({ ...filter, search: event.target.value })
                    }
                    className="h-8 w-full pl-9 text-sm"
                />
            </div>
            {isRosterFilterActive(filter) && (
                <>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange(EMPTY_ROSTER_FILTER)}
                    >
                        {t('Clear')}
                    </Button>
                    <span className="rounded-full border border-muted bg-muted/40 px-2 py-1 text-xs text-muted-foreground">
                        {t(':n results').replace(':n', String(resultCount))}
                    </span>
                </>
            )}
        </div>
    );
}
