import type { LucideIcon } from 'lucide-react';
import { iconTone } from '@/lib/icon-tones';
import type { IconTone } from '@/lib/icon-tones';
import { cn } from '@/lib/utils';

/** Icon in its own colour, with a light filling. */
export function ColorIcon({
    icon: Icon,
    onSidebar = false,
    className,
}: {
    icon: LucideIcon;
    /** For the dark blue sidebar. */
    onSidebar?: boolean;
    /** Sets the size. */
    className?: string;
}) {
    const tone = iconTone(Icon);

    return (
        <Icon
            className={cn(
                'shrink-0 fill-current/20',
                onSidebar ? tone.onSidebar : tone.text,
                className,
            )}
        />
    );
}

/** Coloured square with an icon, for headings, tiles and lists. */
export function IconTile({
    icon: Icon,
    tone = iconTone(Icon),
    className,
}: {
    icon: LucideIcon;
    /** Only where the colour does not follow from the icon. */
    tone?: IconTone;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-lg',
                tone.text,
                tone.tile,
                className,
            )}
        >
            <Icon className="size-1/2 fill-current/20" />
        </span>
    );
}
