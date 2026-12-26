import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/shared/form-field';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { OTHER_VALUE, rankItems } from './options';
import type { OtherChoice } from './use-other-choice';

/** Picks a rank from the list, or lets the user type one that is missing. */
export function RankField({
    id,
    label,
    hint,
    ranks,
    choice,
    onChange,
    error,
}: {
    id: string;
    label: string;
    hint?: string;
    ranks: RankOption[];
    choice: OtherChoice;
    onChange: (rank: string) => void;
    error?: string;
}) {
    const { t } = useTranslation();

    return (
        <FormField label={label} htmlFor={id} hint={hint} error={error}>
            <Combobox
                id={id}
                value={choice.selection}
                onValueChange={(value) => {
                    choice.setSelection(value);
                    onChange(value === OTHER_VALUE ? choice.otherText : value);
                }}
                items={rankItems(ranks, t)}
                placeholder={t('Select rank')}
                searchPlaceholder={t('Search ranks…')}
            />
            {choice.isOther && (
                <Input
                    className="mt-2 h-9"
                    value={choice.otherText}
                    onChange={(e) => {
                        choice.setOtherText(e.target.value);
                        onChange(e.target.value.trim());
                    }}
                    maxLength={100}
                    placeholder={t('Enter rank')}
                />
            )}
        </FormField>
    );
}
