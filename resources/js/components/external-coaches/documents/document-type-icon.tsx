import {
    Award,
    CreditCard,
    FileText,
    Files,
    Fingerprint,
    ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const LOOKS: Record<string, { icon: LucideIcon; color: string; tile: string }> =
    {
        combined: {
            icon: Files,
            color: 'text-violet-600 dark:text-violet-400',
            tile: 'bg-violet-50 dark:bg-violet-500/15',
        },
        aadhaar: {
            icon: Fingerprint,
            color: 'text-orange-600 dark:text-orange-400',
            tile: 'bg-orange-50 dark:bg-orange-500/15',
        },
        pan: {
            icon: CreditCard,
            color: 'text-blue-600 dark:text-blue-400',
            tile: 'bg-blue-50 dark:bg-blue-500/15',
        },
        certificate: {
            icon: Award,
            color: 'text-amber-600 dark:text-amber-400',
            tile: 'bg-amber-50 dark:bg-amber-500/15',
        },
        police_verification: {
            icon: ShieldCheck,
            color: 'text-emerald-600 dark:text-emerald-400',
            tile: 'bg-emerald-50 dark:bg-emerald-500/15',
        },
    };

const OTHER = {
    icon: FileText,
    color: 'text-slate-600 dark:text-slate-300',
    tile: 'bg-slate-100 dark:bg-slate-500/20',
};

/** Coloured icon of a document type, so the types are easy to tell apart. */
export function DocumentTypeIcon({ type }: { type: string }) {
    const { icon: Icon, color } = LOOKS[type] ?? OTHER;

    return <Icon className={cn('size-4 shrink-0', color)} />;
}

/** The same icon on a coloured square, for the cards. */
export function DocumentTypeTile({ type }: { type: string }) {
    const { icon: Icon, color, tile } = LOOKS[type] ?? OTHER;

    return (
        <span
            className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-lg',
                color,
                tile,
            )}
        >
            <Icon className="size-5" />
        </span>
    );
}
