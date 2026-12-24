import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { EMPTY_ROSTER_FILTER, isRosterFilterActive } from './roster-filter';
import type { RosterFilter } from './roster-filter';

type Option = { value: string; label: string };

/** Select has no empty value, so "all" stands in for it. */
const ALL = '_all';

function FilterSelect({
    value,
    onChange,
    placeholder,
    allLabel,
    options,
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    allLabel: string;
    options: Option[];
    className: string;
}) {
    return (
        <Select
            value={value || ALL}
            onValueChange={(next) => onChange(next === ALL ? '' : next)}
        >
            <SelectTrigger className={`h-8 w-auto ${className} gap-2 px-2.5`}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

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
    roles: Option[];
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
