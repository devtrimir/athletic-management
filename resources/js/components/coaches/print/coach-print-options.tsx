import {
    PrintOption,
    PrintOptions,
    PrintSectionChoices,
} from '@/components/print/profile/print-options';
import type { PrintSections } from '@/components/print/profile/use-print-sections';
import { useTranslation } from '@/hooks/use-translation';
import { DEFAULT_SECTIONS, SECTION_LABELS } from './types';
import type { SectionKey } from './types';

export function CoachPrintOptions({
    choice,
    showPlayers,
    onToggleShowPlayers,
}: {
    choice: PrintSections<SectionKey>;
    /** Lists the athletes behind each promotion or reward. */
    showPlayers: boolean;
    onToggleShowPlayers: () => void;
}) {
    const { t } = useTranslation();

    return (
        <PrintOptions>
            <PrintSectionChoices
                sections={DEFAULT_SECTIONS.map((key) => ({
                    key,
                    label: t(SECTION_LABELS[key]),
                }))}
                choice={choice}
            />
            <PrintOption
                label={t('Show player data in promotions / rewards')}
                checked={showPlayers}
                onToggle={onToggleShowPlayers}
            />
        </PrintOptions>
    );
}
