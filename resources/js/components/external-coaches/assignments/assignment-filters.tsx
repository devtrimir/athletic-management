import { Link } from '@inertiajs/react';
import { assignments } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';
import type { AssignmentFilters as Filters } from './types';

const FIELD_CLASS =
    'h-9 rounded-md border border-input bg-background px-3 text-sm';

export function AssignmentFilters({
    coachId,
    filters,
    statusOptions,
    perPage,
}: {
    coachId: number;
    filters: Filters;
    statusOptions: string[];
    perPage: number;
}) {
    const { t } = useTranslation();
    const listUrl = assignments.url(coachId);

    return (
        <form
            className="mb-3 grid gap-2 sm:grid-cols-5"
            action={listUrl}
            method="get"
        >
            <input
                className={FIELD_CLASS}
                name="search"
                placeholder={t('Search player / PNO / phone')}
                type="text"
                defaultValue={filters.search}
            />
            <select
                className={FIELD_CLASS}
                name="status"
                defaultValue={filters.status || 'all'}
            >
                <option value="all">{t('All assignment statuses')}</option>
                {statusOptions.map((status) => (
                    <option key={status} value={status}>
                        {translateValue(status, t)}
                    </option>
                ))}
            </select>
            <select
                className={FIELD_CLASS}
                name="active"
                defaultValue={filters.active || 'all'}
            >
                <option value="all">{t('All activity')}</option>
                <option value="active">{t('Active now')}</option>
                <option value="inactive">{t('Inactive now')}</option>
            </select>
            <input name="per_page" type="hidden" defaultValue={perPage} />
            <Button type="submit" variant="outline">
                {t('Apply')}
            </Button>
            <Button asChild type="button" variant="outline">
                <Link href={listUrl}>{t('Reset')}</Link>
            </Button>
        </form>
    );
}
