import { Head } from '@inertiajs/react';
import { PRINT_COLUMNS } from '@/components/external-coaches/print/print-columns';
import type { CoachesPrintProps } from '@/components/external-coaches/print/types';
import { ColumnsPrint } from '@/components/print/columns-print';
import { useTranslation } from '@/hooks/use-translation';

export default function ExternalCoachesPrint({
    coaches,
    filters,
    printedAt,
}: CoachesPrintProps) {
    const { t } = useTranslation();

    return (
        <>
            <Head title={t('External coaches')} />
            <ColumnsPrint
                title={t('External coaches')}
                printedAt={printedAt}
                info={[
                    filters.selected > 0
                        ? `${t('Selected rows')}: ${filters.selected}`
                        : null,
                    filters.status
                        ? `${t('Status')}: ${t(filters.status)}`
                        : null,
                    filters.sport ? `${t('Sport')}: ${filters.sport}` : null,
                    filters.training_venue
                        ? `${t('Training venue')}: ${filters.training_venue}`
                        : null,
                    filters.q ? `${t('Search')}: ${filters.q}` : null,
                ]}
                rows={coaches}
                columns={PRINT_COLUMNS}
                emptyText={t('No external coaches found.')}
            />
        </>
    );
}
