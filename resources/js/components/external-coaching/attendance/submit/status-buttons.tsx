import { useTranslation } from '@/hooks/use-translation';
import { attendanceStatusBadgeClass } from '@/lib/external-coaching';
import { cn } from '@/lib/utils';

export function StatusButtons({
    id,
    statuses,
    value,
    onChange,
}: {
    id: string;
    statuses: string[];
    value: string;
    onChange: (status: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <div
            id={id}
            className="grid min-w-0 grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-4"
        >
            {statuses.map((status) => (
                <button
                    key={status}
                    type="button"
                    onClick={() => onChange(status)}
                    className={cn(
                        'h-9 min-w-0 rounded-md border px-2 text-xs font-medium break-words whitespace-normal transition-colors sm:px-3 sm:text-sm',
                        status === value
                            ? attendanceStatusBadgeClass(status)
                            : 'bg-background text-foreground hover:bg-muted',
                    )}
                >
                    {t(status)}
                </button>
            ))}
        </div>
    );
}
