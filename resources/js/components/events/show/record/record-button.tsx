import { Pencil, Trophy } from 'lucide-react';
import { ColorIcon } from '@/components/shared/color-icon';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { EventRecord } from '../types';

/** Adds a record, or shows the one that was set and opens it. Without onClick it only shows it. */
export function RecordButton({
    record,
    onClick,
}: {
    record: EventRecord | null;
    onClick?: () => void;
}) {
    const { t } = useTranslation();

    if (!record) {
        return onClick ? (
            <Button
                variant="outline"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={onClick}
            >
                <ColorIcon icon={Trophy} className="size-3.5" />
                {t('Add merit record')}
            </Button>
        ) : (
            <span className="text-xs text-muted-foreground">—</span>
        );
    }

    const isFirst = record.previous_record === null;

    return (
        <button
            type="button"
            title={onClick && t('Edit merit record')}
            disabled={!onClick}
            className="relative block w-full rounded-md border border-amber-300 bg-amber-50 px-6 py-1.5 text-center text-xs text-amber-900 enabled:hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200 dark:enabled:hover:bg-amber-950/60"
            onClick={onClick}
        >
            <span className="flex items-center justify-center gap-1 font-medium">
                <ColorIcon icon={Trophy} className="size-3.5" />
                {isFirst ? t('First record') : t('Record broken')}
                {onClick && (
                    <Pencil className="absolute top-2 right-2 size-3" />
                )}
            </span>
            <span className="mt-0.5 block font-semibold tabular-nums">
                {isFirst
                    ? record.new_record
                    : `${record.previous_record} → ${record.new_record}`}
            </span>
            {record.previous_holder_name && (
                <span className="block break-words whitespace-normal opacity-80">
                    {t('Old')}: {record.previous_holder_name}
                </span>
            )}
        </button>
    );
}
