import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { print as printCoaches } from '@/actions/App/Http/Controllers/CoachController';
import { index as exportCoaches } from '@/actions/App/Http/Controllers/CoachExportController';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { appendFilters, listingUrl } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { openInNewTab } from '@/lib/open-in-new-tab';
import type { CoachFilters } from './types';

export type ReportAction = 'print' | 'export';

/** Prints everything matching the filters, or exports it; the export can be limited to the selected rows. */
export function CoachReportDialog({
    action,
    onClose,
    selectedIds,
    filters,
    filteredCount,
}: {
    action: ReportAction | null;
    onClose: () => void;
    selectedIds: string[];
    filters: CoachFilters;
    filteredCount: number;
}) {
    const { t } = useTranslation();
    const [orientation, setOrientation] =
        useState<PrintOrientation>('landscape');
    const isPrint = action === 'print';

    function summary(): string {
        if (isPrint) {
            return t('Printing all :count filtered coaches.').replace(
                ':count',
                String(filteredCount),
            );
        }

        if (selectedIds.length > 0) {
            return t('Exporting :n selected coaches.').replace(
                ':n',
                String(selectedIds.length),
            );
        }

        return t('Exporting all :count coaches.').replace(
            ':count',
            String(filteredCount),
        );
    }

    function print(): void {
        openInNewTab(listingUrl(printCoaches.url(), filters, { orientation }));
        onClose();
    }

    function download(): void {
        const params = new URLSearchParams();

        if (selectedIds.length > 0) {
            selectedIds.forEach((id) => params.append('ids[]', id));
        } else {
            appendFilters(params, filters);
        }

        window.location.href = `${exportCoaches.url()}?${params.toString()}`;
        onClose();
    }

    return (
        <Dialog
            open={action !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isPrint ? t('Print coaches') : t('Export coaches')}
                    </DialogTitle>
                    <DialogDescription>{summary()}</DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    {isPrint && (
                        <OrientationSelect
                            value={orientation}
                            onChange={setOrientation}
                        />
                    )}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        {t('Cancel')}
                    </Button>
                    {isPrint ? (
                        <Button onClick={print}>
                            <Printer className="mr-1.5 h-4 w-4" />
                            {t('Print')}
                        </Button>
                    ) : (
                        <Button onClick={download}>
                            <Download className="mr-1.5 h-4 w-4" />
                            {t('Download Excel')}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function OrientationSelect({
    value,
    onChange,
}: {
    value: PrintOrientation;
    onChange: (value: PrintOrientation) => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="mt-5 space-y-2">
            <Label htmlFor="print-orientation">{t('Print orientation')}</Label>
            <Select
                value={value}
                onValueChange={(next) => onChange(next as PrintOrientation)}
            >
                <SelectTrigger id="print-orientation">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="landscape">{t('Landscape')}</SelectItem>
                    <SelectItem value="portrait">{t('Portrait')}</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}
