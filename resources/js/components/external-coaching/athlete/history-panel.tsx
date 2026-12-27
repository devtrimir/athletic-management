import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { ListPanel } from '../portal/list-panel';

/** Rows shown at first, and added by each "Show more". */
const PAGE_SIZE = 10;

/** Shows the first records of the month; the number shown stays when the month changes. */
export function HistoryPanel({
    children: rows,
    ...panel
}: Omit<ComponentProps<typeof ListPanel>, 'count' | 'children'> & {
    children: ReactNode[];
}) {
    const { t } = useTranslation();
    const [visible, setVisible] = useState(PAGE_SIZE);

    return (
        <ListPanel count={rows.length} {...panel}>
            <div className="divide-y">{rows.slice(0, visible)}</div>
            {rows.length > PAGE_SIZE && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground sm:px-5">
                    <span>
                        {t('Showing :shown of :total')
                            .replace(
                                ':shown',
                                String(Math.min(visible, rows.length)),
                            )
                            .replace(':total', String(rows.length))}
                    </span>
                    <div className="flex gap-2">
                        {visible < rows.length ? (
                            <>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        setVisible(visible + PAGE_SIZE)
                                    }
                                >
                                    {t('Show more')}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setVisible(rows.length)}
                                >
                                    {t('Show all')}
                                </Button>
                            </>
                        ) : (
                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setVisible(PAGE_SIZE)}
                            >
                                {t('Show less')}
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </ListPanel>
    );
}
