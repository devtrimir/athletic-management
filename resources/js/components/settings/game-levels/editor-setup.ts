import CompetitionController from '@/actions/App/Http/Controllers/Settings/CompetitionController';
import GameLevelController from '@/actions/App/Http/Controllers/Settings/GameLevelController';
import type { Competition, EditorTarget, GameLevel } from './types';

function levelSetup(level: GameLevel | null) {
    return {
        record: level,
        form: level
            ? GameLevelController.update.form(level.id)
            : GameLevelController.store.form(),
        title: level ? 'Edit game level' : 'New game level',
        description:
            'A game level groups competitions that earn the same points.',
    };
}

function competitionSetup(competition: Competition | null) {
    return {
        record: competition,
        form: competition
            ? CompetitionController.update.form(competition.id)
            : CompetitionController.store.form(),
        title: competition ? 'Edit competition' : 'New competition',
        description:
            'A competition belongs to one game level; its level decides the points.',
    };
}

/** The record, the address and the (untranslated) texts of the dialog. */
export function editorSetup(target: EditorTarget) {
    return target.kind === 'level'
        ? levelSetup(target.level)
        : competitionSetup(target.competition);
}
