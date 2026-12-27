import { LabelledValue } from '@/components/shared/labelled-value';
import { useTranslation } from '@/hooks/use-translation';
import type { TrainingVenue } from '../types';
import { VenueStatusBadge } from '../venue-status-badge';

export function VenueDetails({ venue }: { venue: TrainingVenue }) {
    const { t } = useTranslation();
    const notSet = t('Not set');
    const hasCoordinates = venue.latitude && venue.longitude;

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
                <LabelledValue
                    label={t('Status')}
                    value={<VenueStatusBadge status={venue.status} />}
                />
                <LabelledValue label={t('City')} value={venue.city || notSet} />
                <LabelledValue
                    label={t('State')}
                    value={venue.state || notSet}
                />
                <LabelledValue
                    label={t('Allowed radius (meters)')}
                    value={`${venue.allowed_radius_meters} m`}
                />
                <LabelledValue
                    label={t('Coordinates')}
                    value={
                        hasCoordinates
                            ? `${venue.latitude}, ${venue.longitude}`
                            : notSet
                    }
                />
            </div>
            <div className="border-t p-6">
                <LabelledValue
                    label={t('Address')}
                    value={venue.address || notSet}
                />
            </div>
            {venue.remarks && (
                <div className="border-t p-6">
                    <LabelledValue label={t('Remarks')} value={venue.remarks} />
                </div>
            )}
        </div>
    );
}
