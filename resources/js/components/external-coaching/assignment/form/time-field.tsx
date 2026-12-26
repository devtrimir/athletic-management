import { Clock, X } from 'lucide-react';
import { FormField } from '@/components/members/form/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';

/** Optional time of the day as HH:mm, with a button to empty it. */
export function TimeField({
    id,
    label,
    value,
    error,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <FormField label={label} htmlFor={id} error={error}>
            <div className="flex min-w-0 items-center overflow-hidden rounded-md border bg-background shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50">
                <span className="flex h-9 w-10 shrink-0 items-center justify-center border-r bg-muted/40 text-muted-foreground">
                    <Clock className="size-4" />
                </span>
                <Input
                    id={id}
                    type="time"
                    step="60"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="h-9 min-w-0 flex-1 rounded-none border-0 shadow-none focus-visible:ring-0"
                />
                {value && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0 rounded-none text-muted-foreground hover:text-foreground"
                        onClick={() => onChange('')}
                        aria-label={t('Clear :name').replace(':name', label)}
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>
        </FormField>
    );
}
