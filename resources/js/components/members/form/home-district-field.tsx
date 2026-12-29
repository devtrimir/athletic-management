import { Combobox } from '@/components/combobox';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { namedItems, OTHER_VALUE } from './options';
import type { OtherChoice } from './use-other-choice';

/** Picks a home district, or lets the user type one from outside the state. */
export function HomeDistrictField({
    districts,
    choice: { selection, setSelection, otherText, setOtherText, isOther },
    errors,
    onChange,
}: {
    districts: { id: number; name: string }[];
    choice: OtherChoice;
    errors: { home_district_id?: string; other_home_district?: string };
    /** Only one of the two has a value, never both. */
    onChange: (districtId: string, otherDistrict: string) => void;
}) {
    const { t } = useTranslation();

    function changeSelection(value: string): void {
        const isOtherChosen = value === OTHER_VALUE;

        setSelection(value);
        onChange(isOtherChosen ? '' : value, isOtherChosen ? otherText : '');
    }

    return (
        <div className="grid content-start gap-2">
            <Label htmlFor="home_district_id">{t('Home district')}</Label>
            <Combobox
                id="home_district_id"
                value={selection}
                onValueChange={changeSelection}
                items={[
                    ...namedItems(districts),
                    { value: OTHER_VALUE, label: t('Other / Out of State') },
                ]}
                placeholder={t('Select district')}
                searchPlaceholder={t('Search districts…')}
            />
            <InputError message={errors.home_district_id} />
            {isOther && (
                <div className="space-y-1.5 pt-1">
                    <Label
                        htmlFor="other_home_district"
                        className="text-xs text-muted-foreground"
                    >
                        {t('Specify other / out-of-state home district')}
                    </Label>
                    <Input
                        id="other_home_district"
                        className="h-9"
                        placeholder={t('e.g. Rohtak, Haryana')}
                        value={otherText}
                        onChange={(e) => {
                            setOtherText(e.target.value);
                            onChange('', e.target.value);
                        }}
                    />
                    <InputError message={errors.other_home_district} />
                </div>
            )}
        </div>
    );
}
