import CompetitionController from '@/actions/App/Http/Controllers/Settings/CompetitionController';
import { useTranslation } from '@/hooks/use-translation';
import { ItemButtons, ItemName } from './item-parts';
import type { Competition } from './types';

export function CompetitionRow({
    competition,
    onEdit,
}: {
    competition: Competition;
    onEdit: () => void;
}) {
    const { t } = useTranslation();

    return (
        <li className="flex items-center justify-between gap-3 px-4 py-2.5">
            <div className="min-w-0">
                <ItemName
                    name={competition.name_en}
                    active={competition.is_active}
                    className="text-sm"
                />
                <div className="text-xs text-muted-foreground">
                    {competition.name_hi}
                    {competition.tournaments_count > 0 &&
                        ` · ${t('Tournaments')}: ${competition.tournaments_count}`}
                </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
                <ItemButtons
                    name={competition.name_en}
                    onEdit={onEdit}
                    deleteForm={CompetitionController.destroy.form(
                        competition.id,
                    )}
                />
            </div>
        </li>
    );
}
