import { Combobox } from '@/components/combobox';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import { namedItems, OTHER_VALUE } from './options';
import type { MemberForm } from './use-member-form';

/** Picks a home district, or lets the user type one from outside the state. */
export function HomeDistrictField({ memberForm }: { memberForm: MemberForm }) {
    const { t } = useTranslation();
    const { options, setData, errors, homeDistrictChoice } = memberForm;
    const { selection, setSelection, otherText, setOtherText, isOther } =
        homeDistrictChoice;

    function changeSelection(value: string): void {
        const isOtherChosen = value === OTHER_VALUE;

        setSelection(value);
        setData((current) => ({
            ...current,
            home_district_id: isOtherChosen ? '' : value,
            other_home_district: isOtherChosen ? otherText : '',
        }));
    }

    return (
        <div className="grid content-start gap-2">
            <Label htmlFor="home_district_id">{t('Home district')}</Label>
            <Combobox
                id="home_district_id"
                value={selection}
                onValueChange={changeSelection}
                items={[
                    ...namedItems(options.districts),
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
                            setData('other_home_district', e.target.value);
                        }}
                    />
                    <InputError message={errors.other_home_district} />
                </div>
            )}
        </div>
    );
}
