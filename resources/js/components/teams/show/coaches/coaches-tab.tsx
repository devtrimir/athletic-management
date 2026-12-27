import { Deferred } from '@inertiajs/react';
import { Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { CoachQuickView } from '@/components/coaches/quick-view/coach-quick-view';
import { TabSkeleton } from '@/components/shared/tab-skeleton';
import { COACH_ROLES } from '@/components/teams/team-roles';
import { Button } from '@/components/ui/button';
import type { IdSelection } from '@/hooks/use-id-selection';
import { useTranslation } from '@/hooks/use-translation';
import { coachRoleLabel } from '@/lib/coach';
import { uniqueSessions } from '../helpers';
import { matchesRosterFilter } from '../roster-filter';
import type { RosterFilter } from '../roster-filter';
import { RosterFilterBar } from '../roster-filter-bar';
import type { CoachAssignmentRow } from '../types';
import { CoachesTable } from './coaches-table';
import { RemoveCoachesDialog } from './remove-coaches-dialog';
import { useRemoveCoaches } from './use-remove-coaches';

export function CoachesTab({
    teamId,
    coaches = [],
    filter,
    onFilterChange,
    selection,
    onAdd,
}: {
    teamId: number;
    coaches?: CoachAssignmentRow[];
    filter: RosterFilter;
    onFilterChange: (filter: RosterFilter) => void;
    selection: IdSelection;
    onAdd: () => void;
}) {
    const { t } = useTranslation();
    const [quickViewId, setQuickViewId] = useState<number | null>(null);
    const removeCoaches = useRemoveCoaches(teamId, selection);
    const visibleCoaches = coaches.filter((row) =>
        matchesRosterFilter(
            row,
            [row.coach?.full_name, row.coach?.display_name, row.coach?.pno],
            filter,
        ),
    );

    function confirmRemoveSelected() {
        removeCoaches.start({
            coachIds: Array.from(selection.ids),
            names: coaches.flatMap(({ coach }) =>
                coach && selection.ids.has(coach.id) ? coach.full_name : [],
            ),
            isBulk: true,
        });
    }

    return (
        <div className="space-y-3">
            <div className="rounded-lg border bg-card p-3 dark:bg-slate-950/70">
                <Deferred data="coaches" fallback={<></>}>
                    <RosterFilterBar
                        filter={filter}
                        onChange={onFilterChange}
                        sessions={uniqueSessions(coaches)}
                        roles={COACH_ROLES.map((role) => ({
                            value: role,
                            label: coachRoleLabel(role, t),
                        }))}
                        resultCount={visibleCoaches.length}
                    />
                </Deferred>
                <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                    {selection.ids.size > 0 && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={confirmRemoveSelected}
                        >
                            <Trash2 className="mr-1.5 h-4 w-4" />
                            {t('Remove selected (:count)').replace(
                                ':count',
                                String(selection.ids.size),
                            )}
                        </Button>
                    )}
                    <Button
                        size="sm"
                        onClick={onAdd}
                        title={t('Add coach (⌘⇧H)')}
                    >
                        <Users className="mr-1.5 h-4 w-4" />
                        {t('Add coach')}
                    </Button>
                </div>
            </div>

            <Deferred
                data="coaches"
                fallback={<TabSkeleton rowClassName="h-10 w-full" />}
            >
                <CoachesTable
                    rows={visibleCoaches}
                    selection={selection}
                    onQuickView={setQuickViewId}
                    onRemove={(coach) =>
                        removeCoaches.start({
                            coachIds: [coach.id],
                            names: [coach.full_name],
                            isBulk: false,
                        })
                    }
                />
            </Deferred>

            <RemoveCoachesDialog removeCoaches={removeCoaches} />
            <CoachQuickView
                coachId={quickViewId}
                open={quickViewId !== null}
                onClose={() => setQuickViewId(null)}
            />
        </div>
    );
}
