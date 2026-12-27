import { router } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import type { MemberOption } from '@/components/member-picker';

/** These always have a value, so they count as a filter only when changed. */
export const DEFAULT_CHOICES = {
    // Every athlete.
    limit: '',
    group_by: 'overall',
    subgroup_by: 'none',
    ranking_scope: 'within_group',
};

const LIST_KEYS = [
    'session_ids',
    'sport_ids',
    'tier_ids',
    'unit_ids',
    'district_ids',
    'member_ids',
] as const;

const TEXT_KEYS = ['member_name', 'pno', 'from_date', 'to_date'] as const;

export type ChoiceKey = keyof typeof DEFAULT_CHOICES;
export type ListKey = (typeof LIST_KEYS)[number];
type TextKey = (typeof TEXT_KEYS)[number];

type RankingFilters = Record<ChoiceKey, string> &
    Record<ListKey, string[]> &
    Record<TextKey, string>;

/** The filters as the server sends them. */
export type RankingFilterProps = Record<ListKey, number[]> &
    Partial<Record<TextKey, string | null>> &
    Record<Exclude<ChoiceKey, 'limit'>, string> & {
        limit?: number | string | null;
    };

export type RankingQuery = Record<string, string | string[]>;

function currentFilters(
    props: RankingFilterProps,
    selectedMembers: MemberOption[],
): RankingFilters {
    return {
        limit: String(props.limit ?? ''),
        group_by: props.group_by,
        subgroup_by: props.subgroup_by,
        ranking_scope: props.ranking_scope,
        session_ids: props.session_ids.map(String),
        sport_ids: props.sport_ids.map(String),
        tier_ids: props.tier_ids.map(String),
        unit_ids: props.unit_ids.map(String),
        district_ids: props.district_ids.map(String),
        member_ids: selectedMembers.map((member) => String(member.id)),
        member_name: props.member_name ?? '',
        pno: props.pno ?? '',
        from_date: props.from_date ?? '',
        to_date: props.to_date ?? '',
    };
}

/** Leaves out empty filters, and the page: a changed filter starts at the first one again. */
function rankingQuery(filters: RankingFilters): RankingQuery {
    const query: RankingQuery = {
        group_by: filters.group_by,
        subgroup_by: filters.subgroup_by,
        ranking_scope: filters.ranking_scope,
    };

    for (const key of LIST_KEYS) {
        if (filters[key].length > 0) {
            query[key] = filters[key];
        }
    }

    for (const key of [...TEXT_KEYS, 'limit'] as const) {
        const text = filters[key].trim();

        if (text !== '') {
            query[key] = text;
        }
    }

    return query;
}

function hasActiveFilters(filters: RankingFilters): boolean {
    const choiceKeys = Object.keys(DEFAULT_CHOICES) as ChoiceKey[];

    return (
        LIST_KEYS.some((key) => filters[key].length > 0) ||
        TEXT_KEYS.some((key) => filters[key] !== '') ||
        choiceKeys.some((key) => filters[key] !== DEFAULT_CHOICES[key])
    );
}

/** Filters of the ranking report. They live in the page address. */
export function useRankingFilters(
    reportKey: string,
    props: RankingFilterProps,
    selectedMembers: MemberOption[],
) {
    const filters = currentFilters(props, selectedMembers);
    const query = rankingQuery(filters);

    function visit(newQuery: RankingQuery): void {
        router.get(ReportController.show(reportKey).url, newQuery, {
            replace: true,
            preserveScroll: true,
            preserveState: true,
        });
    }

    return {
        filters,
        selectedMembers,
        query,
        hasFilters: hasActiveFilters(filters),
        apply: (changes: Partial<RankingFilters>) =>
            visit(rankingQuery({ ...filters, ...changes })),
        clearAll: () => visit({}),
        printUrl: (columns: string[]) =>
            ReportController.print.url(reportKey, {
                query: { ...query, columns },
            }),
        exportUrl: (columns: string[]) =>
            ReportController.exportMethod.url(reportKey, {
                query: { format: 'xlsx', ...query, columns },
            }),
    };
}

export type RankingFiltersState = ReturnType<typeof useRankingFilters>;
