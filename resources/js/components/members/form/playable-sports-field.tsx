import { useState } from 'react';
import { RemoveMemberSportDialog } from '@/components/members/remove-member-sport-dialog';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { EMPTY_PLAYABLE_SPORT, isEmptySport } from './form-data';
import { PlayableSportCard } from './playable-sport-card';
import type { PlayableSportFormData } from './types';
import type { MemberForm } from './use-member-form';

/** The sports a member plays. Rows with details ask for confirmation before removal. */
export function PlayableSportsField({
    memberForm,
    activeTeams,
}: {
    memberForm: MemberForm;
    activeTeams: ConnectedTeamInfo[];
}) {
    const { t } = useTranslation();
    const [removingIndex, setRemovingIndex] = useState<number | null>(null);
    const { options, data, setData } = memberForm;
    const rows = data.playable_sports;
    const removingRow = removingIndex === null ? null : rows[removingIndex];

    function sportName(sportId?: string): string {
        const sport = options.sports.find(({ id }) => String(id) === sportId);

        return sport?.name ?? '';
    }

    function teamsPlaying(sportId?: string): ConnectedTeamInfo[] {
        return activeTeams.filter((team) => String(team.sport_id) === sportId);
    }

    function updateRow(
        index: number,
        changes: Partial<PlayableSportFormData>,
    ): void {
        setData(
            'playable_sports',
            rows.map((row, i) => (i === index ? { ...row, ...changes } : row)),
        );
    }

    function removeRow(index: number): void {
        setData(
            'playable_sports',
            rows.filter((_, i) => i !== index),
        );
        setRemovingIndex(null);
    }

    return (
        <>
            <div className="grid gap-3">
                <div className="flex items-center justify-between">
                    <Label>{t('Sports')}</Label>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            setData('playable_sports', [
                                ...rows,
                                EMPTY_PLAYABLE_SPORT,
                            ])
                        }
                    >
                        {t('Add sport')}
                    </Button>
                </div>
                {rows.map((row, index) => (
                    <PlayableSportCard
                        key={index}
                        index={index}
                        sport={row}
                        sportName={sportName(row.sport_id)}
                        sports={options.sports}
                        isActiveInTeam={teamsPlaying(row.sport_id).length > 0}
                        onChange={(changes) => updateRow(index, changes)}
                        onRemove={() =>
                            isEmptySport(row)
                                ? removeRow(index)
                                : setRemovingIndex(index)
                        }
                    />
                ))}
            </div>
            <RemoveMemberSportDialog
                open={removingIndex !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRemovingIndex(null);
                    }
                }}
                sportName={sportName(removingRow?.sport_id)}
                connectedTeams={teamsPlaying(removingRow?.sport_id)}
                onConfirm={() => {
                    if (removingIndex !== null) {
                        removeRow(removingIndex);
                    }
                }}
            />
        </>
    );
}
