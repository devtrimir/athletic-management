import { Download, Printer } from 'lucide-react';
import {
    exportMethod as exportAttendances,
    index as attendancesIndex,
} from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { openPrintView } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';
import { COLUMN_GROUPS } from './export-columns';
import type { AttendanceFilters } from './types';
import { useColumnChoice } from './use-column-choice';
import type { ColumnChoice } from './use-column-choice';

/** Exports or prints the ticked records, or all that match the filters. */
export function ExportDialog({
    filters,
    selectedIds,
}: {
    filters: AttendanceFilters;
    selectedIds: number[];
}) {
    const { t } = useTranslation();
    const choice = useColumnChoice();

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-8"
                >
                    <Download className="size-4" />
                    {t('Export / Print')}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                    <DialogTitle>{t('Choose columns')}</DialogTitle>
                </DialogHeader>

                <div className="flex flex-wrap items-center gap-2 border-b pb-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={choice.chooseAll}
                    >
                        {t('Select all')}
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={choice.chooseDefault}
                    >
                        {t('Default')}
                    </Button>
                    <span className="text-xs text-muted-foreground">
                        {choice.chosen.length} {t('columns selected')}
                    </span>
                </div>

                <div className="grid gap-3 py-3 sm:grid-cols-2 xl:grid-cols-3">
                    {COLUMN_GROUPS.map((group) => (
                        <ColumnGroup
                            key={group.label}
                            group={group}
                            choice={choice}
                        />
                    ))}
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <ExportLink
                        columns={choice.chosen}
                        selectedIds={selectedIds}
                    />
                    <Button
                        type="button"
                        onClick={() =>
                            openPrintView(
                                attendancesIndex.url(),
                                filters,
                                selectedIds,
                                choice.chosen,
                            )
                        }
                    >
                        <Printer className="size-4" />
                        {t('Open print view')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ColumnGroup({
    group,
    choice: { chosen, setColumns },
}: {
    group: (typeof COLUMN_GROUPS)[number];
    choice: ColumnChoice;
}) {
    const { t } = useTranslation();
    const keys = group.columns.map((column) => column.key);

    return (
        <section className="rounded-lg border bg-muted/10 p-3">
            <label className="flex items-center gap-2 text-sm font-semibold">
                <Checkbox
                    checked={keys.every((key) => chosen.includes(key))}
                    onCheckedChange={(checked) =>
                        setColumns(keys, checked === true)
                    }
                />
                {t(group.label)}
            </label>
            <div className="mt-3 grid gap-2">
                {group.columns.map(({ key, label }) => (
                    <label
                        key={key}
                        className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                        <Checkbox
                            checked={chosen.includes(key)}
                            onCheckedChange={(checked) =>
                                setColumns([key], checked === true)
                            }
                        />
                        {t(label)}
                    </label>
                ))}
            </div>
        </section>
    );
}

/** Its own component, so that the page address is only read in the browser. */
function ExportLink({
    columns,
    selectedIds,
}: {
    columns: string[];
    selectedIds: number[];
}) {
    const { t } = useTranslation();
    const params = new URLSearchParams(window.location.search);

    params.delete('columns[]');
    params.delete('ids[]');
    columns.forEach((column) => params.append('columns[]', column));
    selectedIds.forEach((id) => params.append('ids[]', String(id)));

    return (
        <Button asChild variant="outline">
            <a href={`${exportAttendances.url()}?${params}`}>
                <Download className="size-4" />
                {t('Export selected')}
            </a>
        </Button>
    );
}
