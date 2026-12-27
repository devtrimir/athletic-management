import type { ReactNode } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { useTranslation } from '@/hooks/use-translation';
import type { PrintSections } from './use-print-sections';

/** On-screen choices for the print; hidden on paper. */
export function PrintOptions({ children }: { children: ReactNode }) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-3 print:hidden">
            <div className="text-sm font-semibold text-foreground">
                {t('Print options')}
            </div>
            {children}
        </div>
    );
}

export function PrintOption({
    label,
    checked,
    onToggle,
}: {
    label: string;
    checked: boolean;
    onToggle: () => void;
}) {
    return (
        <label className="flex w-fit items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-sm">
            <Checkbox checked={checked} onCheckedChange={onToggle} />
            <span>{label}</span>
        </label>
    );
}

/** One checkbox for each part of the record. */
export function PrintSectionChoices<Key extends string>({
    sections,
    choice: { isSelected, toggle },
}: {
    /** The labels are already translated. */
    sections: { key: Key; label: string }[];
    choice: PrintSections<Key>;
}) {
    return (
        <div className="flex flex-wrap gap-2">
            {sections.map(({ key, label }) => (
                <PrintOption
                    key={key}
                    label={label}
                    checked={isSelected(key)}
                    onToggle={() => toggle(key)}
                />
            ))}
        </div>
    );
}
