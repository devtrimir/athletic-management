import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { namedItems } from '@/components/members/form/options';
import { useTranslation } from '@/hooks/use-translation';

type NamedOption = { id: number; name: string };

type PostingField = {
    id: string;
    label: string;
    value: string;
    options: NamedOption[];
    error?: string;
    wide?: boolean;
};

/** A person is posted at a unit OR a district, so choosing one clears the other. */
export function PostingFields({
    unit,
    district,
    onChange,
}: {
    unit: PostingField;
    district: PostingField;
    onChange: (unitId: string, districtId: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FormField
                label={unit.label}
                htmlFor={unit.id}
                error={unit.error}
                wide={unit.wide}
            >
                <Combobox
                    id={unit.id}
                    value={unit.value}
                    onValueChange={(value) =>
                        onChange(value, value ? '' : district.value)
                    }
                    items={namedItems(unit.options)}
                    placeholder={t('Select unit')}
                    searchPlaceholder={t('Search units…')}
                />
            </FormField>
            <FormField
                label={district.label}
                htmlFor={district.id}
                error={district.error}
                wide={district.wide}
            >
                <Combobox
                    id={district.id}
                    value={district.value}
                    onValueChange={(value) =>
                        onChange(value ? '' : unit.value, value)
                    }
                    disabled={unit.value !== ''}
                    items={namedItems(district.options)}
                    placeholder={t('Select district')}
                    searchPlaceholder={t('Search districts…')}
                />
                <p className="text-xs text-muted-foreground">
                    {t('Posted at a unit or a district — not both.')}
                </p>
            </FormField>
        </>
    );
}
