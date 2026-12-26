import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';

type Props<Row extends { id: number }> = {
    title: string;
    emptyMessage: string;
    searchPlaceholder: string;
    rows: Row[];
    search: string;
    setSearch: (search: string) => void;
    selection: IdSelection;
    renderRow: (row: Row) => ReactNode;
};

/** Searchable tick list of people to restore with the session. */
export function RestorePicker<Row extends { id: number }>({
    title,
    emptyMessage,
    searchPlaceholder,
    rows,
    search,
    setSearch,
    selection,
    renderRow,
}: Props<Row>) {
    const { t } = useTranslation();

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">{title}</p>
                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                            selection.replace(rows.map((row) => row.id))
                        }
                        disabled={rows.length === 0}
                    >
                        {t('Select all')}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={selection.clear}
                        disabled={selection.ids.size === 0}
                    >
                        {t('Deselect all')}
                    </Button>
                </div>
            </div>
            {rows.length === 0 ? (
                <p className="rounded-lg border border-dashed p-2 text-sm text-muted-foreground">
                    {emptyMessage}
                </p>
            ) : (
                <>
                    <div className="relative">
                        <Input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.currentTarget.value)
                            }
                            placeholder={searchPlaceholder}
                            className="h-9 pl-8"
                        />
                        <Search className="pointer-events-none absolute top-2 left-2 h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="grid max-h-72 gap-2 overflow-y-auto rounded-lg border bg-muted/40 p-2 sm:grid-cols-2 xl:grid-cols-3">
                        {rows.map((row) => (
                            <label
                                key={row.id}
                                className="flex items-start gap-2 rounded-md border bg-background p-2 text-sm"
                            >
                                <Checkbox
                                    checked={selection.ids.has(row.id)}
                                    onCheckedChange={() =>
                                        selection.toggle(row.id)
                                    }
                                />
                                {renderRow(row)}
                            </label>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
