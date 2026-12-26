import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';

const TONES = {
    amber: {
        box: 'border-amber-200 bg-amber-50/60 dark:border-amber-900/40 dark:bg-amber-950/20',
        icon: 'text-amber-600 dark:text-amber-400',
        title: 'text-amber-900 dark:text-amber-200',
        badge: 'border-amber-400 text-amber-800 dark:text-amber-300',
        text: 'text-amber-800/90 dark:text-amber-300/80',
    },
    sky: {
        box: 'border-sky-200 bg-sky-50/60 dark:border-sky-900/40 dark:bg-sky-950/20',
        icon: 'text-sky-600 dark:text-sky-400',
        title: 'text-sky-900 dark:text-sky-200',
        badge: 'border-sky-400 text-sky-800 dark:text-sky-300',
        text: 'text-sky-800/90 dark:text-sky-300/80',
    },
};

/** Says what a deletion changes for one kind of connected record. */
export function ImpactNotice({
    tone,
    icon: Icon,
    title,
    outcome,
    description,
    className = 'space-y-1',
    children,
}: {
    tone: keyof typeof TONES;
    icon: LucideIcon;
    title: string;
    outcome: string;
    description: string;
    className?: string;
    children?: ReactNode;
}) {
    const colors = TONES[tone];

    return (
        <div className={`rounded-lg border p-3.5 ${colors.box}`}>
            <div className="flex items-start gap-2.5">
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${colors.icon}`} />
                <div className={`flex-1 ${className}`}>
                    <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${colors.title}`}>
                            {title}
                        </h4>
                        <Badge
                            variant="outline"
                            className={`text-xs ${colors.badge}`}
                        >
                            {outcome}
                        </Badge>
                    </div>
                    <p className={`text-xs ${colors.text}`}>{description}</p>
                    {children}
                </div>
            </div>
        </div>
    );
}
