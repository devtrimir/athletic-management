import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';

type ExportColumn = { key: string; label: string };

/** Lets the user pick columns, then print them or download them as Excel. */
export function ExportColumnsDialog({
    title,
    description,
    columns,
    defaultColumns = columns.map((column) => column.key),
    open,
    onOpenChange,
    onPrint,
    onDownload,
}: {
    title: string;
    description: string;
    columns: readonly ExportColumn[];
    /** Keys ticked at first; all columns when left out. */
    defaultColumns?: string[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onPrint: (columns: string[]) => void;
    onDownload: (columns: string[]) => void;
}) {
    const { t } = useTranslation();
    const [selectedColumns, setSelectedColumns] = useState(defaultColumns);

    function toggleColumn(key: string, checked: boolean): void {
        setSelectedColumns((current) =>
            checked
                ? [...current, key]
                : current.filter((column) => column !== key),
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">
                                {t('Select columns to export')}
                            </Label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="text-xs text-primary hover:underline"
                                    onClick={() =>
                                        setSelectedColumns(
                                            columns.map((column) => column.key),
                                        )
                                    }
                                >
                                    {t('Select all')}
                                </button>
                                <button
                                    type="button"
                                    className="text-xs text-muted-foreground hover:underline"
                                    onClick={() => setSelectedColumns([])}
                                >
                                    {t('Clear')}
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 rounded-md border p-3">
                            {columns.map(({ key, label }) => (
                                <label
                                    key={key}
                                    className="flex cursor-pointer items-center gap-2 text-sm"
                                >
                                    <Checkbox
                                        checked={selectedColumns.includes(key)}
                                        onCheckedChange={(checked) =>
                                            toggleColumn(key, Boolean(checked))
                                        }
                                    />
                                    {t(label)}
                                </label>
                            ))}
                        </div>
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
                        onClick={() => {
                            onPrint(selectedColumns);
                            onOpenChange(false);
                        }}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                    <Button
                        disabled={selectedColumns.length === 0}
                        onClick={() => {
                            onDownload(selectedColumns);
                            onOpenChange(false);
                        }}
                    >
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
