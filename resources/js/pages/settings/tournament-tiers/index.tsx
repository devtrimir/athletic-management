import { Form, Head, Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import TournamentTierController from '@/actions/App/Http/Controllers/Settings/TournamentTierController';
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
import { useLocalFilters } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

type Tier = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string;
    weight: number;
};

export default function Index({ tiers }: { tiers: Tier[] }) {
    const { t } = useTranslation();
    const { query, setQuery, clear, hasFilters } = useLocalFilters();

    const filtered = useMemo(() => {
        const q = query.toLowerCase().trim();

        return !q
            ? tiers
            : tiers.filter(
                  (t) =>
                      t.code.toLowerCase().includes(q) ||
                      t.label_hi.toLowerCase().includes(q) ||
                      t.label_en.toLowerCase().includes(q),
              );
    }, [tiers, query]);

    return (
        <>
            <Head title="Tournament Tiers" />

            <h1 className="sr-only">Tournament Tiers</h1>

            <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                    <Heading
                        variant="small"
                        title={t('Tournament Tiers')}
                        description={t('Manage reference tournament tiers')}
                    />
                    <Button asChild size="sm">
                        <Link href={TournamentTierController.create.url()}>
                            <Plus className="mr-1.5 h-4 w-4" />
                            {t('New tier')}
                        </Link>
                    </Button>
                </div>

                <ListingFilterBar
                    search={{
                        value: query,
                        onChange: setQuery,
                        placeholder: t('Search tiers…'),
                    }}
                    hasFilters={hasFilters}
                    onClearFilters={clear}
                />

                <div className="overflow-hidden rounded-xl border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50 hover:bg-muted/50">
                                <TableHead>{t('Code')}</TableHead>
                                <TableHead>{t('Label (Hindi)')}</TableHead>
                                <TableHead>{t('Label (English)')}</TableHead>
                                <TableHead>{t('Weight')}</TableHead>
                                <TableHead className="w-0 text-right">
                                    {t('Actions')}
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
                                        className="py-12 text-center text-muted-foreground"
                                    >
                                        {tiers.length === 0
                                            ? t('No tournament tiers yet.')
                                            : t('No tiers match your search.')}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map((tier) => (
                                    <TableRow key={tier.id}>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className="font-mono"
                                            >
                                                {tier.code}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-medium">
                                            {tier.label_hi}
                                        </TableCell>
                                        <TableCell>{tier.label_en}</TableCell>
                                        <TableCell className="text-muted-foreground tabular-nums">
                                            {tier.weight}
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
                                                        href={TournamentTierController.edit.url(
                                                            tier.id,
                                                        )}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <Form
                                                    {...TournamentTierController.destroy.form(
                                                        tier.id,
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
            title: 'Tournament Tiers',
            href: TournamentTierController.index.url(),
        },
    ],
};
