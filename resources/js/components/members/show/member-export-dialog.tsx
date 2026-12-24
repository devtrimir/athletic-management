import { usePage } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { show as exportMember } from '@/actions/App/Http/Controllers/MemberExportController';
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
import type { RankOption } from '@/lib/ranks';
import { EXPORT_COLUMNS, printMember } from './member-export';
import type { Member } from './types';

export function MemberExportDialog({
    member,
    ranks,
    open,
    onOpenChange,
}: {
    member: Member;
    ranks: RankOption[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;
    const [selectedColumns, setSelectedColumns] = useState<string[]>(
        EXPORT_COLUMNS.map((c) => c.key),
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg" aria-describedby={undefined}>
                <DialogHeader>
                    <DialogTitle>{t('Export member')}</DialogTitle>
                </DialogHeader>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
                    <p className="text-sm text-muted-foreground">
                        {member.full_name}
                    </p>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label className="text-sm font-medium">
                                {t('Select columns to export')}
                            </Label>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    className="text-xs text-primary hover:underline"
                                    onClick={() =>
                                        setSelectedColumns(
                                            EXPORT_COLUMNS.map((c) => c.key),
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
                            {EXPORT_COLUMNS.map((col) => (
                                <label
                                    key={col.key}
                                    className="flex cursor-pointer items-center gap-2 text-sm"
                                >
                                    <Checkbox
                                        checked={selectedColumns.includes(
                                            col.key,
                                        )}
                                        onCheckedChange={(checked) => {
                                            setSelectedColumns((prev) =>
                                                checked
                                                    ? [...prev, col.key]
                                                    : prev.filter(
                                                          (k) => k !== col.key,
                                                      ),
                                            );
                                        }}
                                    />
                                    {t(col.label)}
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
                            printMember(member, selectedColumns, {
                                ranks,
                                locale,
                                t,
                            });
                            onOpenChange(false);
                        }}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                    <Button
                        disabled={selectedColumns.length === 0}
                        onClick={() => {
                            window.location.href = exportMember.url(member, {
                                query: { columns: selectedColumns },
                            });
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
