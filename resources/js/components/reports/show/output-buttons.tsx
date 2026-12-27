import { Download, Printer } from 'lucide-react';
import type { ColumnChoice } from '@/components/data-table/table-columns';
import { useColumnVisibility } from '@/components/data-table/use-column-visibility';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportFilterState } from './use-report-filters';

/** Print and Excel, with the filters and columns that are on the page now. */
export function OutputButtons({
    columnChoice,
    filterState,
}: {
    columnChoice: ColumnChoice;
    filterState: Pick<ReportFilterState, 'printUrl' | 'exportUrl'>;
}) {
    const { t } = useTranslation();
    const { visibility } = useColumnVisibility(
        columnChoice.name,
        columnChoice.columns,
    );
    const shownColumns = Object.keys(visibility).filter(
        (key) => key !== 'sno' && visibility[key],
    );

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() =>
                    window.open(
                        filterState.printUrl(shownColumns),
                        '_blank',
                        'noopener',
                    )
                }
            >
                <Printer className="mr-1.5 size-4" />
                {t('Print')}
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={() =>
                    window.location.assign(filterState.exportUrl(shownColumns))
                }
            >
                <Download className="mr-1.5 size-4" />
                {t('Excel')}
            </Button>
        </>
    );
}
