import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import type { ExternalCoachingData } from './types';

function Assignments({
    assignments,
}: {
    assignments: ExternalCoachingData['assignments'];
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">
                {t('External coaching assignments')}
            </h3>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Period')}</TableHead>
                            <TableHead>{t('External coach')}</TableHead>
                            <TableHead>{t('Venue')}</TableHead>
                            <TableHead>{t('Sport')}</TableHead>
                            <TableHead>{t('Status')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {assignments.map((assignment, index) => (
                            <TableRow key={assignment.id}>
                                <SerialCell number={index + 1} />
                                <TableCell>
                                    {assignment.start_date ?? '-'} →{' '}
                                    {assignment.end_date ?? '-'}
                                </TableCell>
                                <TableCell>
                                    {assignment.external_coach?.name ?? '-'}
                                </TableCell>
                                <TableCell>
                                    {assignment.training_venue?.name ?? '-'}
                                </TableCell>
                                <TableCell>
                                    {assignment.sport?.name ?? '-'}
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">
                                        {t(assignment.status)}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}

function Attendances({
    attendances,
}: {
    attendances: NonNullable<ExternalCoachingData['attendances']>;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">
                {t('External training attendance')}
            </h3>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Date')}</TableHead>
                            <TableHead>{t('Status')}</TableHead>
                            <TableHead>{t('Geo status')}</TableHead>
                            <TableHead>{t('Review status')}</TableHead>
                            <TableHead>{t('Distance')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {attendances.map((attendance, index) => (
                            <TableRow key={attendance.id}>
                                <SerialCell number={index + 1} />
                                <TableCell>
                                    {attendance.attendance_date ?? '-'}
                                </TableCell>
                                <TableCell>
                                    {t(attendance.final_attendance_status)}
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant={
                                            attendance.geo_status === 'valid'
                                                ? 'secondary'
                                                : 'destructive'
                                        }
                                    >
                                        {t(attendance.geo_status)}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">
                                        {t(attendance.review_status)}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {attendance.distance_from_venue_meters ??
                                        '-'}{' '}
                                    m
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}

function PerformanceUpdates({
    updates,
}: {
    updates: NonNullable<ExternalCoachingData['performanceUpdates']>;
}) {
    const { t } = useTranslation();

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-semibold">
                {t('Performance updates')}
            </h3>
            <div className="overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <SerialHead />
                            <TableHead>{t('Date')}</TableHead>
                            <TableHead>{t('Level')}</TableHead>
                            <TableHead>{t('Score')}</TableHead>
                            <TableHead>{t('Summary')}</TableHead>
                            <TableHead>{t('Review status')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {updates.map((update, index) => (
                            <TableRow key={update.id}>
                                <SerialCell number={index + 1} />
                                <TableCell>
                                    {update.update_date ?? '-'}
                                </TableCell>
                                <TableCell>
                                    {update.performance_level
                                        ? t(update.performance_level)
                                        : '-'}
                                </TableCell>
                                <TableCell>
                                    {update.performance_score ?? '-'}
                                </TableCell>
                                <TableCell>{update.training_summary}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">
                                        {t(update.review_status)}
                                    </Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </section>
    );
}

export function ExternalCoachingTab({
    data,
}: {
    data: ExternalCoachingData | undefined;
}) {
    return (
        <div className="space-y-6 rounded-xl border bg-card p-6">
            <Assignments assignments={data?.assignments ?? []} />
            {data?.attendances && (
                <Attendances attendances={data.attendances} />
            )}
            {data?.performanceUpdates && (
                <PerformanceUpdates updates={data.performanceUpdates} />
            )}
        </div>
    );
}
