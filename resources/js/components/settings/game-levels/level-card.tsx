import { Plus } from 'lucide-react';
import GameLevelController from '@/actions/App/Http/Controllers/Settings/GameLevelController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { CompetitionRow } from './competition-row';
import { ItemButtons, ItemName } from './item-parts';
import type { Competition, EditorTarget, GameLevel } from './types';

/** A game level with the competitions in it. */
export function LevelCard({
    level,
    onEdit,
}: {
    level: GameLevel;
    onEdit: (target: EditorTarget) => void;
}) {
    const { t } = useTranslation();

    function editCompetition(competition: Competition | null) {
        onEdit({ kind: 'competition', levelId: level.id, competition });
    }

    return (
        <section className="overflow-hidden rounded-xl border">
            <header className="flex items-center justify-between gap-3 bg-muted/50 px-4 py-3">
                <div className="min-w-0">
                    <ItemName
                        name={level.name_en}
                        active={level.is_active}
                        className="font-medium"
                    />
                    <div className="text-sm text-muted-foreground">
                        {level.name_hi}
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => editCompetition(null)}
                    >
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('Competition')}
                    </Button>
                    <ItemButtons
                        name={level.name_en}
                        onEdit={() => onEdit({ kind: 'level', level })}
                        deleteForm={GameLevelController.destroy.form(level.id)}
                    />
                </div>
            </header>

            <ul className="divide-y">
                {level.competitions.length === 0 && (
                    <li className="px-4 py-4 text-sm text-muted-foreground">
                        {t('No competitions in this level yet.')}
                    </li>
                )}
                {level.competitions.map((competition) => (
                    <CompetitionRow
                        key={competition.id}
                        competition={competition}
                        onEdit={() => editCompetition(competition)}
                    />
                ))}
            </ul>
        </section>
    );
}
