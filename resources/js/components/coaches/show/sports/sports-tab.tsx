import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/CoachSportController';
import { RemoveMemberSportDialog } from '@/components/members/remove-member-sport-dialog';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { SportFormDialog } from './sport-form-dialog';
import { SportsTable } from './sports-table';
import type { CoachSport, SportOption, TierOption } from './types';

/** The coach's sport specializations, with add, edit and remove. */
export function CoachSportsTab({
    coachId,
    sports,
    sportOptions,
    tiers,
    activeTeams,
}: {
    coachId: number;
    sports: CoachSport[];
    sportOptions: SportOption[];
    tiers: TierOption[];
    /** A sport cannot be removed while the coach is in one of its teams. */
    activeTeams: ConnectedTeamInfo[];
}) {
    const { t } = useTranslation();
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<CoachSport | null>(null);
    const [removing, setRemoving] = useState<CoachSport | null>(null);

    const teamsPlaying = (sport: CoachSport) =>
        activeTeams.filter(
            (team) => String(team.sport_id) === String(sport.id),
        );

    function openForm(sport: CoachSport | null) {
        setEditing(sport);
        setFormOpen(true);
    }

    function remove() {
        if (removing?.coach_sport_id) {
            router.delete(
                destroy.url({
                    coach: coachId,
                    coachSport: removing.coach_sport_id,
                }),
                { preserveScroll: true },
            );
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold">{t('Sports')}</h2>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Manage sport specializations without editing the full coach profile.',
                        )}
                    </p>
                </div>
                <Button type="button" size="sm" onClick={() => openForm(null)}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('Add sport')}
                </Button>
            </div>
            <div className="rounded-xl border bg-card">
                {sports.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">
                        {t('No sports specialization yet.')}
                    </p>
                ) : (
                    <SportsTable
                        sports={sports}
                        isActiveInTeam={(sport) =>
                            teamsPlaying(sport).length > 0
                        }
                        onEdit={openForm}
                        onRemove={setRemoving}
                    />
                )}
            </div>
            <SportFormDialog
                open={formOpen}
                coachId={coachId}
                sport={editing}
                sportOptions={sportOptions}
                tiers={tiers}
                onClose={() => setFormOpen(false)}
            />
            <RemoveMemberSportDialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
                sportName={removing?.name ?? ''}
                connectedTeams={removing ? teamsPlaying(removing) : []}
                entityType="coach"
                onConfirm={remove}
            />
        </div>
    );
}
