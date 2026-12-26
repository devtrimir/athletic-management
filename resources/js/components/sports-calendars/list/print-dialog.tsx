import { Printer } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { SportsCalendar } from '../types';
import { PRINT_COLUMNS, printCalendars } from './print-calendars';

/** Print button that first asks which columns of the current page to print. */
export function PrintDialog({ calendars }: { calendars: SportsCalendar[] }) {
    const { t } = useTranslation();
    const [columns, setColumns] = useState(PRINT_COLUMNS);

    function toggleColumn(key: string, isChosen: boolean): void {
        // Filtering the full list keeps the columns in their fixed order.
        setColumns((current) =>
            PRINT_COLUMNS.filter((column) =>
                column.key === key ? isChosen : current.includes(column),
            ),
        );
    }

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={calendars.length === 0}
                >
                    <Printer className="mr-1.5 h-4 w-4" />
                    {t('Print')}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('Select columns to print')}</DialogTitle>
                    <DialogDescription>
                        {t('Choose fields and print the current page only.')}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                    {PRINT_COLUMNS.map((column) => (
                        <label
                            key={column.key}
                            className="flex items-center gap-2 text-sm"
                        >
                            <Checkbox
                                checked={columns.includes(column)}
                                onCheckedChange={(checked) =>
                                    toggleColumn(column.key, checked === true)
                                }
                            />
                            <span>{t(column.label)}</span>
                        </label>
                    ))}
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button
                            onClick={() =>
                                printCalendars(calendars, columns, t)
                            }
                            disabled={columns.length === 0}
                        >
                            <Printer className="size-4" />
                            {t('Print')}
                        </Button>
                    </DialogClose>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">
                            {t('Cancel')}
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
