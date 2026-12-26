import { Dumbbell, UserRound } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import type { PortalAssignment } from '../../portal/types';

export function SelectedAthletePanel({
    assignment,
}: {
    assignment?: PortalAssignment;
}) {
    const { t } = useTranslation();

    return (
        <section className="rounded-lg border bg-card p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                        <UserRound className="size-5" />
                    </div>
                    <div className="min-w-0">
                        <div className="text-xs font-medium text-muted-foreground">
                            {t('Selected athlete')}
                        </div>
                        <h2 className="mt-1 truncate text-base font-semibold">
                            {assignment?.member.full_name ??
                                t('Choose an assigned athlete')}
                        </h2>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            {assignment ? (
                                <>
                                    {assignment.member.pno && (
                                        <span className="rounded-md border px-2 py-1">
                                            {assignment.member.pno}
                                        </span>
                                    )}
                                    <span className="rounded-md border px-2 py-1">
                                        {assignment.sport.name}
                                    </span>
                                </>
                            ) : (
                                <span>
                                    {t(
                                        'Use the form panel to search and select an athlete.',
                                    )}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Dumbbell className="size-4" />
                    {assignment
                        ? t('Ready for update')
                        : t('Selection required')}
                </div>
            </div>
        </section>
    );
}
