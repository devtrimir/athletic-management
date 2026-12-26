import { Link } from '@inertiajs/react';
import { Edit3 } from 'lucide-react';
import { edit as editCalendar } from '@/actions/App/Http/Controllers/SportsCalendarController';
import { ListingCell } from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';
import type { SportsCalendar } from '../types';

export function CalendarRow({
    calendar,
    serial,
}: {
    calendar: SportsCalendar;
    serial: number;
}) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <TableRow>
            <ListingCell column="sno">{serial}</ListingCell>
            <ListingCell column="year">{calendar.year}</ListingCell>
            <ListingCell column="competition" className="font-medium">
                {calendar.competition_name}
            </ListingCell>
            <ListingCell column="month">
                {calendar.proposed_month ?? '-'}
            </ListingCell>
            <ListingCell column="annual_month">
                {calendar.proposed_month_annual ?? '-'}
            </ListingCell>
            <ListingCell column="venue">{calendar.proposed_venue}</ListingCell>
            <ListingCell column="report">
                <Badge
                    variant={calendar.report_arrived ? 'default' : 'secondary'}
                >
                    {calendar.report_arrived
                        ? t('Report arrived')
                        : t('Report not arrived')}
                </Badge>
            </ListingCell>
            <ListingCell column="actions">
                <div className="flex justify-center">
                    {can('sports-calendars.update') && (
                        <Button asChild size="icon" variant="ghost">
                            <Link
                                href={editCalendar.url(calendar.id)}
                                aria-label={t('Edit')}
                            >
                                <Edit3 className="size-4" />
                            </Link>
                        </Button>
                    )}
                </div>
            </ListingCell>
        </TableRow>
    );
}
