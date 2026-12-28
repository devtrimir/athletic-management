import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

/** A choice that is on or off. The whole tile can be clicked, not only its switch. */
export function SwitchTile({
    label,
    isOn,
    onChange,
}: {
    label: string;
    isOn: boolean;
    onChange: (isOn: boolean) => void;
}) {
    return (
        <label
            className={cn(
                'flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm leading-snug transition-colors not-in-disabled:cursor-pointer not-in-disabled:hover:bg-muted/50',
                !isOn && 'text-muted-foreground',
            )}
        >
            {label}
            <Switch checked={isOn} onCheckedChange={onChange} />
        </label>
    );
}
