import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/shared/form-field';
import { FormGrid } from '@/components/shared/form-grid';
import { PostingFields } from '@/components/shared/posting-fields';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { HomeDistrictField } from './home-district-field';
import { RankField } from './rank-field';
import type { MemberForm } from './use-member-form';

export function ServiceTab({
    memberForm,
    pnoNotice,
}: {
    memberForm: MemberForm;
    /** Shown below the first row, with the PNO, for example when another person already has it. */
    pnoNotice?: React.ReactNode;
}) {
    const { t } = useTranslation();
    const {
        options,
        data,
        setData,
        errors,
        rankChoice,
        initialRankChoice,
        homeDistrictChoice,
    } = memberForm;

    return (
        <FormGrid>
            <FormField label={t('PNO')} htmlFor="pno" error={errors.pno}>
                <Input
                    id="pno"
                    value={data.pno}
                    onChange={(e) => setData('pno', e.target.value)}
                    maxLength={20}
                    className="font-mono"
                />
            </FormField>
            <RankField
                id="rank"
                label={t('Rank')}
                ranks={options.ranks}
                choice={rankChoice}
                onChange={(rank) => setData('rank', rank)}
                error={errors.rank}
            />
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
            {pnoNotice}
            <RankField
                id="initial_rank"
                label={t('Initial rank')}
                hint={t('(rank at hiring)')}
                ranks={options.ranks}
                choice={initialRankChoice}
                onChange={(rank) => setData('initial_rank', rank)}
                error={errors.initial_rank}
            />
            <PostingFields
                unit={{
                    id: 'current_unit_id',
                    label: t('Posting unit'),
                    value: data.current_unit_id,
                    options: options.units,
                    error: errors.current_unit_id,
                }}
                district={{
                    id: 'posting_district_id',
                    label: t('Posting district'),
                    value: data.posting_district_id,
                    options: options.districts,
                    error: errors.posting_district_id,
                }}
                onChange={(unitId, districtId) =>
                    setData((current) => ({
                        ...current,
                        current_unit_id: unitId,
                        posting_district_id: districtId,
                    }))
                }
            />
            <HomeDistrictField
                districts={options.districts}
                choice={homeDistrictChoice}
                errors={errors}
                onChange={(districtId, otherDistrict) =>
                    setData((current) => ({
                        ...current,
                        home_district_id: districtId,
                        other_home_district: otherDistrict,
                    }))
                }
            />
        </FormGrid>
    );
}
