import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

/** Shown in place of the list while it has no records. */
export function NoAchievements({
    icon: Icon,
    title,
    message,
    action,
}: {
    icon: LucideIcon;
    title: string;
    message: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="rounded-full bg-muted p-3 text-muted-foreground">
                <Icon className="size-6" />
            </div>
            <h4 className="mt-4 text-sm font-semibold">{title}</h4>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
                {message}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
