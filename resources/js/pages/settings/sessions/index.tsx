import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import SportSessionController from '@/actions/App/Http/Controllers/Settings/SportSessionController';
import { OptionFilterPill } from '@/components/data-table/filter-pill';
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

type SportSession = {
    id: number;
    name: string;
    start_year: number;
    end_year: number;
    is_current: boolean;
};

export default function Index({ sessions }: { sessions: SportSession[] }) {
    const { t } = useTranslation();
    const { query, setQuery, values, setValue, clear, hasFilters } =
        useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return sessions.filter((s) => {
            const matchesQuery = !q || s.name.toLowerCase().includes(q);

            return matchesQuery && matchesOption(s.is_current, values.status);
        });
    }, [sessions, query, values]);

    return (
        <>
            <Head title="Sport sessions" />

            <h1 className="sr-only">Sport sessions</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Sport sessions')}
                        description={t('Manage reference sport session years')}
                    />
                    <Button asChild size="sm">
                        <Link href={SportSessionController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New session')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search sessions…'),
                    }}
                    filters={[
                        <OptionFilterPill
                            key="status"
                            label={t('Status')}
                            options={[
                                { value: 'true', label: t('Current') },
                                { value: 'false', label: t('Past') },
                            ]}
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
                                <TableHead>{t('Years')}</TableHead>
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
                                        colSpan={4}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {sessions.length === 0
                                            ? t('No sessions yet.')
                                            : t(
                                                  'No sessions match your filters.',
                                              )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((session) => (
                                    <TableRow key={session.id}>
                                        <TableCell className="font-medium">
                                            {session.name}
                                        </TableCell>
                                        <TableCell className="text-muted-foreground tabular-nums">
                                            {session.start_year}–
                                            {session.end_year}
                                        </TableCell>
                                        <TableCell>
                                            {session.is_current ? (
                                                <Badge
                                                    variant="default"
                                                    className="bg-emerald-600 hover:bg-emerald-700"
                                                >
                                                    {t('Current')}
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline">
                                                    {t('Past')}
                                                </Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="w-0">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    title={t('Edit')}
                                                    asChild
                                                >
                                                    <Link
                                                        href={SportSessionController.edit.url(
                                                            session.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...SportSessionController.destroy.form(
                                                        session.id,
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
            title: 'Sport sessions',
            href: SportSessionController.index.url(),
        },
    ],
};
