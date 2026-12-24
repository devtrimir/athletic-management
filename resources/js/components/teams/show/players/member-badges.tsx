import { CircleCheck, CircleX, UserX } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';

const ROLE_COLOURS: Record<string, string> = {
    CAPTAIN:
        'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900/60',
    RESERVE:
        'bg-violet-100 text-violet-900 border-violet-200 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-900/60',
};

const DEFAULT_ROLE_COLOURS =
    'bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900/60';

export function MemberRoleTag({ role }: { role: string | null }) {
    const { t } = useTranslation();
    const colours = ROLE_COLOURS[role ?? ''] ?? DEFAULT_ROLE_COLOURS;

    return (
        <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${colours}`}
        >
            {role ? t(role) : ''}
        </span>
    );
}

export function MemberStatusTag({ leftOn }: { leftOn: string | null }) {
    const { t } = useTranslation();

    if (leftOn) {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <CircleX className="h-3 w-3" />
                {t('Removed')}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <CircleCheck className="h-3 w-3" />
            {t('Active')}
        </span>
    );
}

export function DeletedMemberIcon() {
    const { t } = useTranslation();

    return (
        <span
            className="inline-flex h-4 w-4 shrink-0 cursor-help items-center justify-center rounded-full bg-destructive/15 text-destructive"
            title={t('Deleted member')}
            aria-label={t('Deleted member')}
        >
            <UserX className="h-2.5 w-2.5" />
        </span>
    );
}
