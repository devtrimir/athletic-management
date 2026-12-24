import { Form, Head, Link } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import {
    OptionFilterPill,
    activeStatusOptions,
} from '@/components/data-table/filter-pill';
import { ListingFilterBar } from '@/components/data-table/listing-layout';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { matchesOption, useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

const CATEGORY_VARIANTS: Record<string, string> = {
    INDIVIDUAL:
        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    TEAM: 'bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300',
    COMBAT: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    WATER: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
};

type Sport = {
    id: number;
    name: string;
    name_en: string | null;
    code: string | null;
    category: string;
    slug: string;
    description: string | null;
    is_active: boolean;
    sort_order: number;
    sport_events_count: number;
    event_variants_count: number;
};

const CATEGORIES = ['INDIVIDUAL', 'TEAM', 'COMBAT', 'WATER'] as const;

export default function Index({ sports }: { sports: Sport[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return sports.filter((s) => {
            const matchesQuery =
                !q ||
                s.name.toLowerCase().includes(q) ||
                (s.name_en ?? '').toLowerCase().includes(q) ||
                s.slug.toLowerCase().includes(q) ||
                (s.code?.toLowerCase().includes(q) ?? false) ||
                (s.description?.toLowerCase().includes(q) ?? false);

            return (
                matchesQuery &&
                matchesOption(s.category, values.category) &&
                matchesOption(s.is_active, values.status)
            );
        });
    }, [sports, query, values]);

    return (
        <>
            <Head title={t('Sports')} />

            <h1 className="sr-only">{t('Sports')}</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Sports')}
                        description={t('Manage reference sports disciplines')}
                    />
                    <Button asChild size="sm">
                        <Link href={SportController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New sport')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search sports…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="category"
                            label={t('Category')}
                            options={CATEGORIES.map((category) => ({
                                value: category,
                                label: t(category),
                            }))}
                            value={values.category}
                            onChange={(value) => setValue('category', value)}
                        />,
                        <OptionFilterPill
                            key="status"
                            label={t('Status')}
                            options={activeStatusOptions(t)}
                            value={values.status}
                            onChange={(value) => setValue('status', value)}
                        />,
                    ]}
                    hasFilters={hasFilters}
                    onClearFilters={clear}
                />

                <div className="overflow-hidden rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead>{t('Name')}</TableHead>
                                <TableHead>{t('Code')}</TableHead>
                                <TableHead>{t('Category')}</TableHead>
                                <TableHead className="text-right">
                                    {t('Events')}
                                </TableHead>
                                <TableHead className="text-right">
                                    {t('Variants')}
                                </TableHead>
                                <TableHead>{t('Status')}</TableHead>
                                <TableHead className="w-0 text-right">
                                    {t('Actions')}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {sports.length === 0
                                            ? t('No sports yet.')
                                            : t(
                                                  'No sports match your filters.',
                                              )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((sport) => (
                                    <TableRow key={sport.id}>
                                        <TableCell className="min-w-64">
                                            <div className="space-y-1">
                                                <div className="font-medium">
                                                    {sport.name}
                                                </div>
                                                {sport.description && (
                                                    <div className="line-clamp-2 max-w-md text-xs text-muted-foreground">
                                                        {sport.description}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {sport.code ? (
                                                <Badge
                                                    variant="outline"
                                                    className="font-mono"
                                                >
                                                    {sport.code}
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    -
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    CATEGORY_VARIANTS[
                                                        sport.category
                                                    ] ?? ''
                                                }
                                            >
                                                {t(sport.category)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {sport.sport_events_count}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {sport.event_variants_count}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    sport.is_active
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {sport.is_active
                                                    ? t('Active')
                                                    : t('Inactive')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="w-0">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={t('View')}
                                                    asChild
                                                >
                                                    <Link
                                                        href={SportController.show.url(
                                                            sport.id,
                                                        )}
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={t('Edit')}
                                                    asChild
                                                >
                                                    <Link
                                                        href={SportController.edit.url(
                                                            sport.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...SportController.destroy.form(
                                                        sport.id,
                                                    )}
                                                >
                                                    {({ processing }) => (
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title={t('Delete')}
                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            disabled={
                                                                processing
                                                            }
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </Form>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Sports',
            href: SportController.index.url(),
        },
    ],
};
