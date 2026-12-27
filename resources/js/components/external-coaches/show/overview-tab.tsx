import { DetailItem } from '@/components/shared/detail-item';
import {
    DetailCard,
    DetailGrid,
    DetailSection,
} from '@/components/shared/detail-section';
import { SportCards } from '@/components/shared/sport-cards';
import { StatusHistoryList } from '@/components/shared/status-history-card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate, formatDateTime, isoDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { DocumentList } from './document-list';
import type { ExternalCoach } from './types';

function ServiceDetails({ coach }: { coach: ExternalCoach }) {
    const { t } = useTranslation();

    return (
        <DetailGrid>
            <DetailItem
                label={t('Current status')}
                value={<Badge variant="outline">{t(coach.status)}</Badge>}
            />
            <DetailItem
                label={t('Experience years')}
                value={coach.experience_years}
            />
            <DetailItem
                label={t('Active players coached')}
                value={coach.active_assignments_count}
            />
            <DetailItem
                label={t('Last login')}
                value={formatDateTime(coach.last_login_at)}
            />
            <DetailItem
                label={t('Certifications')}
                value={coach.certification_details}
                wide
            />
            <DetailItem
                label={t('Training venues')}
                value={coach.training_venues
                    .map((venue) => venue.name)
                    .join(', ')}
                wide
            />
        </DetailGrid>
    );
}

export function ExternalCoachOverviewTab({ coach }: { coach: ExternalCoach }) {
    const { t } = useTranslation();

    return (
        <>
            <DetailCard>
                <DetailSection title={t('Identity')}>
                    <DetailGrid>
                        <DetailItem label={t('Name')} value={coach.name} />
                        <DetailItem
                            label={t('Gender')}
                            value={coach.gender && genderLabel(coach.gender, t)}
                        />
                        <DetailItem
                            label={t('Date of birth')}
                            value={formatDate(coach.date_of_birth)}
                        />
                    </DetailGrid>
                </DetailSection>

                <DetailSection title={t('Contact')}>
                    <DetailGrid>
                        <DetailItem label={t('Mobile')} value={coach.phone} />
                        <DetailItem label={t('Email')} value={coach.email} />
                        <DetailItem
                            label={t('Emergency contact')}
                            value={coach.emergency_contact}
                        />
                        <DetailItem label={t('City')} value={coach.city} />
                        <DetailItem
                            label={t('District')}
                            value={coach.district?.name}
                        />
                        <DetailItem
                            label={t('Address')}
                            value={coach.address}
                            wide
                        />
                    </DetailGrid>
                </DetailSection>

                <DetailSection title={t('Service')}>
                    <ServiceDetails coach={coach} />
                </DetailSection>

                <DetailSection title={t('Sports')}>
                    <SportCards sports={coach.sports} />
                </DetailSection>

                <DetailSection title={t('Documents')}>
                    <DocumentList
                        coachId={coach.id}
                        documents={coach.documents}
                    />
                </DetailSection>

                <DetailSection title={t('Notes')}>
                    <DetailGrid>
                        <DetailItem
                            label={t('Remarks')}
                            value={coach.remarks}
                            wide
                        />
                    </DetailGrid>
                </DetailSection>
            </DetailCard>

            <DetailCard>
                <DetailSection title={t('Status history')}>
                    <StatusHistoryList
                        entries={coach.status_history.map((entry) => ({
                            id: entry.id,
                            status: entry.status,
                            // The timestamp is in UTC, the list shows the local day.
                            effective_on: isoDate(new Date(entry.recorded_at)),
                            reason: entry.reason,
                            recorded_by_name:
                                entry.recorded_by?.name ?? t('System'),
                        }))}
                        renderStatus={(status) => (
                            <Badge variant="outline">{t(status)}</Badge>
                        )}
                    />
                </DetailSection>
            </DetailCard>
        </>
    );
}
