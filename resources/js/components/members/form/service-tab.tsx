import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { FormField } from './form-field';
import { HomeDistrictField } from './home-district-field';
import { namedItems } from './options';
import { RankField } from './rank-field';
import type { MemberForm } from './use-member-form';

export function ServiceTab({
    memberForm,
    pnoNotice,
}: {
    memberForm: MemberForm;
    /** Shown beside the PNO, for example when another person already has it. */
    pnoNotice?: React.ReactNode;
}) {
    const { t } = useTranslation();
    const { options, data, setData, errors, rankChoice, initialRankChoice } =
        memberForm;

    return (
        <>
            <div className="grid gap-5 sm:grid-cols-3">
                <FormField label={t('PNO')} htmlFor="pno" error={errors.pno}>
                    <Input
                        id="pno"
                        value={data.pno}
                        onChange={(e) => setData('pno', e.target.value)}
                        maxLength={20}
                        className="font-mono"
                    />
                </FormField>
                {pnoNotice}
                <RankField
                    id="rank"
                    label={t('Rank')}
                    ranks={options.ranks}
                    choice={rankChoice}
                    onChange={(rank) => setData('rank', rank)}
                    error={errors.rank}
                />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <FormField
                    label={t('Joining date')}
                    htmlFor="joining_date"
                    error={errors.joining_date}
                >
                    <DatePicker
                        id="joining_date"
                        value={data.joining_date}
                        onChange={(value) => setData('joining_date', value)}
                    />
                </FormField>
                <FormField
                    label={t('Promotion date')}
                    htmlFor="promotion_date"
                    error={errors.promotion_date}
                >
                    <DatePicker
                        id="promotion_date"
                        value={data.promotion_date}
                        onChange={(value) => setData('promotion_date', value)}
                    />
                </FormField>
                <RankField
                    id="initial_rank"
                    label={t('Initial rank')}
                    hint={t('(rank at hiring)')}
                    ranks={options.ranks}
                    choice={initialRankChoice}
                    onChange={(rank) => setData('initial_rank', rank)}
                    error={errors.initial_rank}
                />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
                <PostingFields memberForm={memberForm} />
                <HomeDistrictField memberForm={memberForm} />
            </div>
        </>
    );
}

/** A member is posted at a unit OR a district, so choosing one clears the other. */
function PostingFields({ memberForm }: { memberForm: MemberForm }) {
    const { t } = useTranslation();
    const { options, data, setData, errors } = memberForm;

    return (
        <>
            <FormField
                label={t('Posting unit')}
                htmlFor="current_unit_id"
                error={errors.current_unit_id}
            >
                <Combobox
                    id="current_unit_id"
                    value={data.current_unit_id}
                    onValueChange={(value) =>
                        setData((current) => ({
                            ...current,
                            current_unit_id: value,
                            posting_district_id: value
                                ? ''
                                : current.posting_district_id,
                        }))
                    }
                    items={namedItems(options.units)}
                    placeholder={t('Select unit')}
                    searchPlaceholder={t('Search units…')}
                />
            </FormField>
            <FormField
                label={t('Posting district')}
                htmlFor="posting_district_id"
                error={errors.posting_district_id}
            >
                <Combobox
                    id="posting_district_id"
                    value={data.posting_district_id}
                    onValueChange={(value) =>
                        setData((current) => ({
                            ...current,
                            posting_district_id: value,
                            current_unit_id: value
                                ? ''
                                : current.current_unit_id,
                        }))
                    }
                    disabled={data.current_unit_id !== ''}
                    items={namedItems(options.districts)}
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
