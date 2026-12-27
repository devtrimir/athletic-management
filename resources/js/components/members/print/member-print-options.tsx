import {
    PrintOptions,
    PrintSectionChoices,
} from '@/components/print/profile/print-options';
import type { PrintSections } from '@/components/print/profile/use-print-sections';
import { useTranslation } from '@/hooks/use-translation';
import { PRINT_SECTIONS } from './print-sections';
import type { SectionKey } from './print-sections';

export function MemberPrintOptions({
    choice,
}: {
    choice: PrintSections<SectionKey>;
}) {
    const { t } = useTranslation();

    return (
        <PrintOptions>
            <PrintSectionChoices
                sections={PRINT_SECTIONS.map(({ key, label }) => ({
                    key,
                    label: t(label),
                }))}
                choice={choice}
            />
        </PrintOptions>
    );
}
