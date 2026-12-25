import { Download } from 'lucide-react';
import { index as exportTournaments } from '@/actions/App/Http/Controllers/TournamentExportController';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { listingUrl } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import type { TournamentFilters } from './types';

/** Exports the selected tournaments, or all that match the filters. */
export function ExportTournamentsDialog({
    open,
    onOpenChange,
    selectedIds,
    filters,
    totalCount,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedIds: Set<number>;
    filters: TournamentFilters;
    totalCount: number;
}) {
    const { t } = useTranslation();
    const selectedCount = selectedIds.size;

    function download(): void {
        window.location.href = exportUrl(selectedIds, filters);
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Export tournaments')}</DialogTitle>
                    <DialogDescription>
                        {selectedCount > 0
                            ? t('Exporting :n selected tournaments.').replace(
                                  ':n',
                                  String(selectedCount),
                              )
                            : t('Exporting all :count tournaments.').replace(
                                  ':count',
                                  String(totalCount),
                              )}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-2">
                    <p className="text-sm font-medium">
                        {t('Excel will use the same columns as this listing.')}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {t('Actions are not included in the Excel file.')}
                    </p>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button onClick={download}>
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function exportUrl(
    selectedIds: Set<number>,
    filters: TournamentFilters,
): string {
    const url = exportTournaments.url();

    if (selectedIds.size === 0) {
        return listingUrl(url, filters);
    }

    const params = new URLSearchParams();
    selectedIds.forEach((id) => params.append('ids[]', String(id)));

    return `${url}?${params}`;
}
