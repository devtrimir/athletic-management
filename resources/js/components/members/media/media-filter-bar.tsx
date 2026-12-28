import { X } from 'lucide-react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import type { MediaFilterOption, MediaFilters, PersonMedia } from './types';

const ALL = '__all__';
const MEDAL_TYPES = ['GOLD', 'SILVER', 'BRONZE', 'MERIT'];

function FilterSelect({
    value,
    onChange,
    label,
    allLabel,
    options,
    widthClassName = 'min-w-28',
}: {
    value: string;
    onChange: (value: string) => void;
    label: string;
    allLabel: string;
    options: MediaFilterOption[];
    widthClassName?: string;
}) {
    const colorClassName = value
        ? 'border-primary/40 bg-primary/8 text-primary'
        : 'border-input text-muted-foreground';

    return (
        <Select
            value={value || ALL}
            onValueChange={(selected) =>
                onChange(selected === ALL ? '' : selected)
            }
        >
            <SelectTrigger
                className={`h-8 w-auto ${widthClassName} gap-1 rounded-full border px-3 text-xs font-medium ${colorClassName}`}
            >
                <SelectValue placeholder={label} />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{allLabel}</SelectItem>
                {options.map((option) => (
                    <SelectItem key={option.id} value={String(option.id)}>
                        {option.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function MediaFilterBar({
    filters,
    options,
    onChange,
    onReset,
    activeCount,
    hasTournamentPhotos,
}: {
    filters: MediaFilters;
    options: PersonMedia['options'];
    onChange: (name: keyof MediaFilters, value: string) => void;
    onReset: () => void;
    activeCount: number;
    hasTournamentPhotos: boolean;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-wrap items-center gap-2">
            {hasTournamentPhotos && (
                <>
                    <FilterSelect
                        value={filters.tournament_id}
                        onChange={(value) => onChange('tournament_id', value)}
                        label={t('Tournament')}
                        allLabel={t('All Tournaments')}
                        options={options.tournaments}
                        widthClassName="min-w-32"
                    />
                    <FilterSelect
                        value={filters.sport_id}
                        onChange={(value) => onChange('sport_id', value)}
                        label={t('Sport')}
                        allLabel={t('All Sports')}
                        options={options.sports}
                    />
                    <FilterSelect
                        value={filters.session_id}
                        onChange={(value) => onChange('session_id', value)}
                        label={t('Session')}
                        allLabel={t('All Sessions')}
                        options={options.sessions}
                    />
                    <FilterSelect
                        value={filters.medal_type}
                        onChange={(value) => onChange('medal_type', value)}
                        label={t('Medal')}
                        allLabel={t('All medals')}
                        options={MEDAL_TYPES.map((type) => ({
                            id: type,
                            name: t(type),
                        }))}
                    />
                </>
            )}

            <FilterSelect
                value={filters.tag}
                onChange={(value) => onChange('tag', value)}
                label={t('Tag')}
                allLabel={t('All tags')}
                options={options.tags.map((tag) => ({ id: tag, name: tag }))}
            />

            {activeCount > 0 && (
                <button
                    type="button"
                    onClick={onReset}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                    <X className="size-3" />
                    {t('Clear filters')} ({activeCount})
                </button>
            )}
        </div>
    );
}
