import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { playerCategoryLabel } from '@/lib/player-category';
import type { RosterSections } from './roster-sections';

/** Roster sections to print or export. */
export function SectionCheckboxes({
    idPrefix,
    sections,
    onChange,
    showRemoved,
    className,
}: {
    idPrefix: string;
    sections: RosterSections;
    onChange: (sections: RosterSections) => void;
    showRemoved: boolean;
    className: string;
}) {
    const { t } = useTranslation();
    const options: { key: keyof RosterSections; label: string }[] = [
        { key: 'all', label: t('Active players') },
        { key: 'gd', label: playerCategoryLabel('GD', t) },
        { key: 'sportQuota', label: t('Sport quota') },
        { key: 'coaches', label: t('Coaches') },
    ];

    if (showRemoved) {
        options.push({ key: 'removed', label: t('Removed players') });
    }

    return (
        <div className={className}>
            {options.map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2">
                    <Checkbox
                        id={`${idPrefix}-${key}`}
                        checked={sections[key]}
                        onCheckedChange={(checked) =>
                            onChange({ ...sections, [key]: Boolean(checked) })
                        }
                    />
                    <Label htmlFor={`${idPrefix}-${key}`}>{label}</Label>
                </div>
            ))}
        </div>
    );
}
