import { Link, router } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { show as showUpdate } from '@/actions/App/Http/Controllers/ExternalCoachPerformanceUpdateController';
import {
    EmptyRow,
    ListingColumnHeads,
} from '@/components/data-table/listing-columns';
import { ListingTable } from '@/components/data-table/listing-table';
import { ListingCell } from '@/components/data-table/table-primitives';
import type { PaginatedListing } from '@/components/listing-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableBody, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';

type ListedUpdate = {
    id: number;
    update_date: string;
    performance_level: string | null;
    performance_score: number | null;
    review_status: string;
    member: { full_name: string; pno: string | null };
    external_coach: { name: string };
    sport: { name: string };
};

export type PaginatedUpdates = PaginatedListing & { data: ListedUpdate[] };

export function UpdatesTable({ updates }: { updates: PaginatedUpdates }) {
    const { t } = useTranslation();

    return (
        <ListingTable>
            <TableHeader className="sticky top-0 z-20">
                <TableRow className="hover:bg-transparent">
                    <ListingColumnHeads />
                </TableRow>
            </TableHeader>
            <TableBody>
                {updates.data.length === 0 && (
                    <EmptyRow>{t('No performance updates found.')}</EmptyRow>
                )}
                {updates.data.map((update, index) => (
                    <UpdateRow
                        key={update.id}
                        update={update}
                        serial={(updates.from ?? 1) + index}
                    />
                ))}
            </TableBody>
        </ListingTable>
    );
}

/** A click anywhere in the row opens the update. */
function UpdateRow({
    update,
    serial,
}: {
    update: ListedUpdate;
    serial: number;
}) {
    const { t } = useTranslation();
    const { member } = update;
    const updateUrl = showUpdate.url(update.id);

    return (
        <TableRow
            className="cursor-pointer"
            onClick={() => router.visit(updateUrl)}
        >
            <ListingCell
                column="sno"
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serial}
            </ListingCell>
            <ListingCell column="date">
                {formatDate(update.update_date)}
            </ListingCell>
            <ListingCell column="member">
                <span className="font-medium">{member.full_name}</span>
                {member.pno && (
                    <span className="ml-1.5 text-muted-foreground">
                        {member.pno}
                    </span>
                )}
            </ListingCell>
            <ListingCell column="coach">
                {update.external_coach.name}
            </ListingCell>
            <ListingCell column="sport">{update.sport.name}</ListingCell>
            <ListingCell column="score" className="tabular-nums">
                {update.performance_score ?? '-'}
            </ListingCell>
            <ListingCell column="level">
                {update.performance_level ? t(update.performance_level) : '-'}
            </ListingCell>
            <ListingCell column="review_status">
                <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
                    {t(update.review_status)}
                </Badge>
            </ListingCell>
            <ListingCell column="actions">
                <Button
                    asChild
                    size="icon"
                    variant="ghost"
                    title={t('Review')}
                    onClick={(event) => event.stopPropagation()}
                >
                    <Link href={updateUrl}>
                        <Eye className="size-4" />
                    </Link>
                </Button>
            </ListingCell>
        </TableRow>
    );
}
