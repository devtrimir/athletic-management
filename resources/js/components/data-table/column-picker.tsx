import { Columns3, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { useTranslation } from '@/hooks/use-translation';
import type { ColumnChoice } from './table-columns';
import { useColumnVisibility } from './use-column-visibility';
import type { ColumnVisibility } from './use-column-visibility';

type PickerColumn = {
    id: string;
    label: string;
    /** Columns with the same group are listed under it. */
    group?: string;
};

function ColumnGroup({
    title,
    columns,
    visibility,
    onChange,
}: {
    title?: string;
    columns: PickerColumn[];
    visibility: ColumnVisibility;
    onChange: (columnId: string, visible: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <fieldset>
            {title && (
                <legend className="px-2 pb-1 text-[11px] font-semibold text-muted-foreground">
                    {t(title)}
                </legend>
            )}
            <div className="grid grid-cols-2 gap-1">
                {columns.map(({ id, label }) => (
                    <label
                        key={id}
                        className="flex cursor-pointer items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-xs text-muted-foreground transition select-none hover:bg-accent active:scale-[0.98] has-data-[state=checked]:border-primary/20 has-data-[state=checked]:bg-primary/5 has-data-[state=checked]:font-medium has-data-[state=checked]:text-foreground"
                    >
                        <Checkbox
                            checked={visibility[id]}
                            onCheckedChange={(checked) =>
                                onChange(id, checked === true)
                            }
                        />
                        <span className="min-w-0 break-words">{t(label)}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

/** Button with a panel to show or hide the columns of a table. */
export function ColumnPicker({ name, columns: allColumns }: ColumnChoice) {
    const { t } = useTranslation();
    const { visibility, isDefault, setColumnVisible, resetColumns } =
        useColumnVisibility(name, allColumns);
    const columns = Object.entries(allColumns)
        .map(([id, column]) => ({ id, ...column }))
        .filter(({ required }) => !required);
    const shownCount = columns.filter(({ id }) => visibility[id]).length;
    const groups = [...new Set(columns.map(({ group }) => group))];
    const count = `${shownCount}/${columns.length}`;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="data-[state=open]:border-primary/50 data-[state=open]:bg-accent"
                >
                    <Columns3 className="mr-1.5 h-4 w-4" />
                    {t('Columns')}
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none font-semibold text-muted-foreground tabular-nums">
                        {count}
                    </span>
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="w-88 max-w-[calc(100vw-1rem)] rounded-xl p-0 shadow-lg"
            >
                <div className="flex h-11 items-center justify-between border-b pr-2 pl-3">
                    <p className="text-sm font-semibold">
                        {t('Columns')}
                        <span className="ml-2 text-xs font-normal text-muted-foreground tabular-nums">
                            {count}
                        </span>
                    </p>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 gap-1.5 px-2 text-xs"
                        disabled={isDefault}
                        onClick={resetColumns}
                    >
                        <RotateCcw className="size-3" />
                        {t('Reset')}
                    </Button>
                </div>
                <div className="max-h-[min(36rem,70vh)] space-y-3 overflow-y-auto p-2">
                    {groups.map((group) => (
                        <ColumnGroup
                            key={group ?? ''}
                            title={group}
                            columns={columns.filter(
                                (column) => column.group === group,
                            )}
                            visibility={visibility}
                            onChange={setColumnVisible}
                        />
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
