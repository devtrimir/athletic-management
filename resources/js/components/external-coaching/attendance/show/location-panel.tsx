import { MapPin } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { formatDateTime } from '@/lib/dates';
import { metersLabel } from '@/lib/external-coaching';
import { Detail } from './detail';
import { Panel } from './panel';
import type { AttendanceDetails } from './types';

export function LocationPanel({
    attendance,
}: {
    attendance: AttendanceDetails;
}) {
    const { t } = useTranslation();

    return (
        <Panel
            icon={MapPin}
            title={t('Location verification')}
            description={t(
                'Submitted location compared with the configured venue radius.',
            )}
        >
            <dl className="grid gap-3 p-4 text-sm sm:grid-cols-2">
                <Detail
                    label={t('Submitted coordinates')}
                    value={coordinates(
                        attendance.submitted_latitude,
                        attendance.submitted_longitude,
                    )}
                />
                <Detail
                    label={t('Venue coordinates')}
                    value={coordinates(
                        attendance.venue_latitude_snapshot,
                        attendance.venue_longitude_snapshot,
                    )}
                />
                <Detail
                    label={t('Allowed radius')}
                    value={metersLabel(
                        attendance.allowed_radius_meters_snapshot,
                    )}
                />
                <Detail
                    label={t('Distance')}
                    value={metersLabel(attendance.distance_from_venue_meters)}
                />
                <Detail
                    label={t('GPS accuracy')}
                    value={metersLabel(attendance.submitted_gps_accuracy)}
                />
                <Detail
                    label={t('IP address')}
                    value={attendance.ip_address ?? '-'}
                />
                <Detail
                    label={t('Reviewed by')}
                    value={attendance.reviewer?.name ?? '-'}
                />
                <Detail
                    label={t('Reviewed at')}
                    value={formatDateTime(attendance.reviewed_at, '-')}
                />
            </dl>
        </Panel>
    );
}

function coordinates(latitude: string | null, longitude: string | null) {
    return latitude && longitude ? `${latitude}, ${longitude}` : '-';
}
