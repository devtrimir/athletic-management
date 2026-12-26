import { DateRangePill } from '@/components/data-table/filter-pill/date-range-pill';
import { dateRangePresets } from '@/components/data-table/filter-pill/date-range-presets';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { fieldLabel } from '@/components/shared/change-log/humanize';
import { translateValue } from '@/lib/external-coaching';
import type { AuditLogFilterLists } from './types';
import type { AuditLogFiltersState } from './use-audit-log-filters';

const ACTOR_TYPES = ['user', 'external_coach', 'system'];
const SOURCES = ['web', 'console'];

/** Lists longer than this get a search box. */
const MAX_OPTIONS_WITHOUT_SEARCH = 8;

/** An array, so that the filter bar can move pills that do not fit behind "More filters". */
export function auditLogFilterPills(
    { filters, apply }: AuditLogFiltersState,
    { entities, actions }: AuditLogFilterLists,
    t: (key: string) => string,
) {
    const labelledOptions = (values: string[]) =>
        values.map((value) => ({ value, label: translateValue(value, t) }));
    const searchPlaceholder = (values: string[]) =>
        values.length > MAX_OPTIONS_WITHOUT_SEARCH ? t('Search…') : undefined;

    return [
        <OptionFilterPill
            key="entity"
            label={t('Record type')}
            options={entities.map((value) => ({
                value,
                label: fieldLabel(value, t),
            }))}
            value={filters.entity}
            onChange={(entity) => apply({ entity: entity ?? null })}
            searchPlaceholder={searchPlaceholder(entities)}
        />,
        <OptionFilterPill
            key="action"
            label={t('Action')}
            options={labelledOptions(actions)}
            value={filters.action}
            onChange={(action) => apply({ action: action ?? null })}
            searchPlaceholder={searchPlaceholder(actions)}
        />,
        <OptionFilterPill
            key="actor_type"
            label={t('Actor')}
            options={labelledOptions(ACTOR_TYPES)}
            value={filters.actor_type}
            onChange={(type) => apply({ actor_type: type ?? null })}
        />,
        <OptionFilterPill
            key="source"
            label={t('Source')}
            options={labelledOptions(SOURCES)}
            value={filters.source}
            onChange={(source) => apply({ source: source ?? null })}
        />,
        <DateRangePill
            key="date"
            label={t('Date')}
            from={filters.from ?? ''}
            to={filters.to ?? ''}
            onChange={(from, to) => apply({ from, to })}
            presets={dateRangePresets(t)}
        />,
    ];
}
