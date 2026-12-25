import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { show as exportCoach } from '@/actions/App/Http/Controllers/CoachExportController';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { EXPORT_COLUMNS, printCoach } from './coach-export';
import type { ExportColumnKey } from './coach-export';
import type { Coach } from './types';

export function CoachExportDialog({
    coach,
    open,
    onOpenChange,
}: {
    coach: Coach;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const [selectedColumns, setSelectedColumns] = useState<ExportColumnKey[]>(
        EXPORT_COLUMNS.map(({ key }) => key),
    );

    function toggleColumn(key: ExportColumnKey, checked: boolean) {
        setSelectedColumns((current) =>
            checked
                ? [...current, key]
                : current.filter((column) => column !== key),
        );
    }

    function print() {
        printCoach(coach, selectedColumns, t);
        onOpenChange(false);
    }

    function download() {
        window.location.href = exportCoach.url(coach, {
            query: { columns: selectedColumns },
        });
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Export coach')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Choose columns, then print or download the current view.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    <p className="mb-3 text-sm font-medium">
                        {t('Select columns to export')}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {EXPORT_COLUMNS.map(({ key, label }) => (
                            <div key={key} className="flex items-center gap-2">
                                <Checkbox
                                    id={`coach-${key}`}
                                    checked={selectedColumns.includes(key)}
                                    onCheckedChange={(checked) =>
                                        toggleColumn(key, Boolean(checked))
                                    }
                                />
                                <Label htmlFor={`coach-${key}`}>
                                    {t(label)}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        variant="outline"
                        disabled={selectedColumns.length === 0}
                        onClick={print}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print preview')}
                    </Button>
                    <Button
                        disabled={selectedColumns.length === 0}
                        onClick={download}
                    >
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
