export const SPECIAL_ACHIEVEMENT_TYPES = [
    'COMMENDATION_DISC',
    'APPRECIATION_LETTER',
    'HONOUR_CERTIFICATE',
    'SPECIAL_RECOGNITION',
    'OTHER',
] as const;

export type SpecialAchievementType = (typeof SPECIAL_ACHIEVEMENT_TYPES)[number];

export type SpecialAchievementRow = {
    id: number;
    achievement_type: SpecialAchievementType;
    title: string;
    awarded_on: string | null;
    issuing_authority: string | null;
    order_reference: string | null;
    order_document: {
        path: string;
        url: string;
        preview_url: string;
        download_url: string;
        original_name: string | null;
        mime_type: string | null;
        size_bytes: number | null;
    } | null;
    place: string | null;
    remarks: string | null;
};

export type SpecialAchievementsData = {
    records: SpecialAchievementRow[];
    summary: {
        total: number;
        commendation_discs: number;
    };
};

export type SpecialAchievementFormData = {
    achievement_type: SpecialAchievementType | '';
    title: string;
    awarded_on: string;
    issuing_authority: string;
    order_reference: string;
    order_document: File | null;
    place: string;
    remarks: string;
};

export type SpecialAchievementFormErrors = Partial<
    Record<keyof SpecialAchievementFormData, string>
>;

/** Where a profile saves its recognitions; each owner has its own controller. */
export type SpecialAchievementRoutes = {
    store: () => string;
    update: (row: SpecialAchievementRow) => string;
    destroy: (row: SpecialAchievementRow) => string;
};

export function typeLabel(value: string, t: (key: string) => string): string {
    switch (value) {
        case 'COMMENDATION_DISC':
            return t('Commendation Disc');
        case 'APPRECIATION_LETTER':
            return t('Appreciation Letter');
        case 'HONOUR_CERTIFICATE':
            return t('Honour Certificate');
        case 'SPECIAL_RECOGNITION':
            return t('Special Recognition');
        default:
            return t('Other');
    }
}
