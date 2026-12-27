import { Download, Printer } from 'lucide-react';
import type { PaginatedListing } from '@/components/listing-pagination';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Number of shown assignments, with the print and export buttons. */
export function AssignmentsToolbar({
    paginator,
    disabled,
    onPrint,
    onExport,
}: {
    paginator: PaginatedListing;
    disabled: boolean;
    onPrint: () => void;
    onExport: () => void;
}) {
    const { t } = useTranslation();
    const { from, to, total } = paginator;
    const shown = from === null ? '0' : `${from}-${to ?? from}`;

    return (
        <div className="mb-3 flex items-center justify-end gap-3">
            <span className="text-xs text-muted-foreground">
                {t('Showing :shown of :total')
                    .replace(':shown', shown)
                    .replace(':total', String(total))}
            </span>
            <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={onPrint}
            >
                <Printer className="mr-2 size-4" />
                {t('Print')}
            </Button>
            <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={onExport}
            >
                <Download className="mr-2 size-4" />
                {t('Export CSV')}
            </Button>
        </div>
    );
}
