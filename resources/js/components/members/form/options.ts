import type { ComboboxItem } from '@/components/combobox';
import { PLAYER_CATEGORIES, playerCategoryLabel } from '@/lib/player-category';
import type { RankOption } from '@/lib/ranks';

type Translate = (key: string) => string;

/** Choice that lets the user type a value missing from the list. */
export const OTHER_VALUE = '__other__';

/** Connects the save button of the FormActionBar to the form. */
export const MEMBER_FORM_ID = 'member-form';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
const PLAYER_LEVELS = ['ZONAL', 'NATIONAL', 'INTERNATIONAL', 'AIPSC'];

export const bloodGroupItems: ComboboxItem[] = BLOOD_GROUPS.map((group) => ({
    value: group,
    label: group,
}));

export function genderItems(t: Translate): ComboboxItem[] {
    return [
        { value: 'M', label: t('Male') },
        { value: 'F', label: t('Female') },
        { value: 'O', label: t('Other gender') },
    ];
}

export function playerCategoryItems(t: Translate): ComboboxItem[] {
    return PLAYER_CATEGORIES.map((category) => ({
        value: category,
        label: playerCategoryLabel(category, t),
    }));
}

export function playerLevelItems(t: Translate): ComboboxItem[] {
    return PLAYER_LEVELS.map((level) => ({ value: level, label: t(level) }));
}

export function rankItems(ranks: RankOption[], t: Translate): ComboboxItem[] {
    return [
        ...ranks.map(({ code, name, short_name: shortName }) => ({
            value: code,
            label: shortName ? `${shortName} - ${name}` : name,
            description: shortName ? name : undefined,
        })),
        { value: OTHER_VALUE, label: t('Other') },
    ];
}

export function namedItems(
    options: { id: number; name: string }[],
): ComboboxItem[] {
    return options.map(({ id, name }) => ({ value: String(id), label: name }));
}
