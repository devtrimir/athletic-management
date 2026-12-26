import { Head } from '@inertiajs/react';
import { ColumnsPrint } from '@/components/print/columns-print';
import { PRINT_COLUMNS } from '@/components/training-venues/print/print-columns';
import type { VenuesPrintProps } from '@/components/training-venues/print/types';
import { useTranslation } from '@/hooks/use-translation';
import { translateValue } from '@/lib/external-coaching';

export default function TrainingVenuesPrint({
    venues,
    filters,
    printedAt,
}: VenuesPrintProps) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('Training venues')} />
            <ColumnsPrint
                title={t('Training venues')}
                printedAt={printedAt}
                info={[
                    filters.status
                        ? `${t('Status')}: ${translateValue(filters.status, t)}`
                        : null,
                    filters.city ? `${t('City')}: ${filters.city}` : null,
                    filters.state ? `${t('State')}: ${filters.state}` : null,
                    filters.coach
                        ? `${t('External coach')}: ${filters.coach}`
                        : null,
                    filters.sport ? `${t('Sport')}: ${filters.sport}` : null,
                    filters.q ? `${t('Search')}: ${filters.q}` : null,
                ]}
                rows={venues}
                columns={PRINT_COLUMNS}
                emptyText={t('No training venues found.')}
            />
        </>
    );
}
