import { SerialCell } from '@/components/data-table/table-primitives';
import { ReviewStatusBadge } from '@/components/external-coaching/attendance/status-badges';
import {
    LevelBadge,
    ScoreBadge,
} from '@/components/external-coaching/performance/performance-badges';
import { ListingPagination } from '@/components/listing-pagination';
import type { PaginatedListing } from '@/components/listing-pagination';
import { TableCell, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { RecordsTable } from './records-table';
import type { PerformanceUpdate } from './types';
import { useTabAddress } from './use-tab-address';

export function PerformanceUpdates({
    updates,
}: {
    updates: PaginatedListing & { data: PerformanceUpdate[] };
}) {
    const { t } = useTranslation();
    const { open } = useTabAddress();

    return (
        <div className="space-y-3">
            <RecordsTable
                headings={[
                    t('Date'),
                    t('External coach'),
                    t('Sport'),
                    t('Level'),
                    t('Score'),
                    t('Summary'),
                    t('Review status'),
                ]}
                emptyText={t('No performance updates found.')}
            >
                {updates.data.map((update, index) => (
                    <UpdateRow
                        key={update.id}
                        update={update}
                        serial={(updates.from ?? 1) + index}
                    />
                ))}
            </RecordsTable>
            {updates.total > 0 && (
                <ListingPagination
                    paginator={updates}
                    itemLabel={t('Performance updates')}
                    onPageChange={(page) => open({ page: String(page) })}
                />
            )}
        </div>
    );
}

function UpdateRow({
    update,
    serial,
}: {
    update: PerformanceUpdate;
    serial: number;
}) {
    const { performance_level: level, performance_score: score } = update;

    return (
        <TableRow>
            <SerialCell number={serial} />
            <TableCell>{formatDate(update.update_date, '-')}</TableCell>
            <TableCell>{update.external_coach?.name ?? '-'}</TableCell>
            <TableCell>{update.sport?.name ?? '-'}</TableCell>
            <TableCell>{level ? <LevelBadge level={level} /> : '-'}</TableCell>
            <TableCell>
                {score === null ? '-' : <ScoreBadge score={score} />}
            </TableCell>
            <TableCell className="min-w-60 whitespace-normal">
                {update.training_summary}
            </TableCell>
            <TableCell>
                <ReviewStatusBadge status={update.review_status} />
            </TableCell>
        </TableRow>
    );
}
