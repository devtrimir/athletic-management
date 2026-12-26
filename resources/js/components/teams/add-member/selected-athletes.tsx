import { UserCheck, X } from 'lucide-react';
import type { MemberOption } from '@/components/member-picker';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { AddMember } from './use-add-member';

function SelectedAthlete({
    athlete,
    onRemove,
}: {
    athlete: MemberOption;
    onRemove: () => void;
}) {
    const { t } = useTranslation();

    return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-2.5 py-1 text-xs shadow-2xs dark:border-sky-900 dark:bg-slate-900/80">
            <UserCheck className="h-3.5 w-3.5 text-sky-600 dark:text-sky-300" />
            <span className="font-medium">{athlete.full_name}</span>
            {athlete.pno && (
                <span className="font-mono text-xs text-muted-foreground">
                    {athlete.pno}
                </span>
            )}
            <button
                type="button"
                className="rounded-full p-0.5 text-muted-foreground hover:bg-sky-100 hover:text-sky-700 dark:hover:bg-slate-800"
                onClick={onRemove}
                aria-label={t('Remove')}
            >
                <X className="h-3 w-3" />
            </button>
        </span>
    );
}

export function SelectedAthletes({ addMember }: { addMember: AddMember }) {
    const { t } = useTranslation();
    const { selected, remove, clear } = addMember;

    if (selected.length === 0) {
        return null;
    }

    return (
        <div className="grid gap-2 rounded-lg border border-sky-200/70 bg-sky-50/70 p-3 dark:border-sky-900/50 dark:bg-sky-950/30">
            <div className="flex items-center justify-between gap-2">
                <Label className="text-xs font-medium text-sky-900 dark:text-sky-200">
                    {t('Selected athletes')}
                </Label>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-sky-700 dark:text-sky-200/80">
                        {selected.length}{' '}
                        {selected.length > 1
                            ? t('athletes selected')
                            : t('athlete selected')}
                    </span>
                    <button
                        type="button"
                        onClick={clear}
                        className="text-xs text-rose-600 hover:text-rose-800 hover:underline dark:text-rose-400"
                    >
                        {t('Clear all')}
                    </button>
                </div>
            </div>
            <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto">
                {selected.map((athlete) => (
                    <SelectedAthlete
                        key={athlete.id}
                        athlete={athlete}
                        onRemove={() => remove(athlete)}
                    />
                ))}
            </div>
        </div>
    );
}
