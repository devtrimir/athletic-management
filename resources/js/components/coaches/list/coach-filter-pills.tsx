import type { ReactNode } from 'react';
import { namedOptions } from '@/components/data-table/filter-pill/filter-options';
import { OptionFilterPill } from '@/components/data-table/filter-pill/option-filter-pill';
import { TextFilterPill } from '@/components/data-table/filter-pill/text-filter-pill';
import { bloodGroupItems } from '@/components/members/form/options';
import { genderLabel } from '@/lib/gender';
import type { CoachFilterLists } from './types';
import type { CoachFiltersState } from './use-coach-filters';

/** One element per filter, because the list layout moves those that do not fit behind "More filters". */
export function coachFilterPills(
    { filters, apply, statusScope }: CoachFiltersState,
    { sports, certificateTypes, genders }: CoachFilterLists,
    t: (key: string) => string,
): ReactNode[] {
    return [
        <OptionFilterPill
            key="blood_group"
            label={t('Blood group')}
            options={bloodGroupItems}
            value={filters.blood_group}
            onChange={(value) => apply({ blood_group: value })}
        />,
        <OptionFilterPill
            key="gender"
            label={t('Gender')}
            options={genders.map((gender) => ({
                value: gender,
                label: genderLabel(gender, t),
            }))}
            value={filters.gender}
            onChange={(value) => apply({ gender: value })}
        />,
        <OptionFilterPill
            key="has_certification"
            label={t('Certification')}
            options={[
                { value: 'true', label: t('Has certification') },
                { value: 'false', label: t('No certification') },
            ]}
            value={filters.has_certification}
            onChange={(value) => apply({ has_certification: value })}
        />,
        <OptionFilterPill
            key="sport_id"
            label={t('Sport')}
            options={namedOptions(sports)}
            value={filters.sport_id}
            onChange={(value) => apply({ sport_id: value })}
            searchPlaceholder={t('Search sports…')}
        />,
        <OptionFilterPill
            key="certification_type"
            label={t('Certificate type')}
            options={certificateTypes.map((type) => ({
                value: type,
                label: t(type),
            }))}
            value={filters.certification_type}
            onChange={(value) => apply({ certification_type: value })}
            searchPlaceholder={t('Search certificate types…')}
        />,
        <TextFilterPill
            key="certification_name"
            label={t('Certificate name')}
            value={filters.certification_name ?? ''}
            placeholder={t('Certification name')}
            onApply={(value) => apply({ certification_name: value })}
        />,
        ...(statusScope === 'player_coaches'
            ? [
                  <OptionFilterPill
                      key="has_active_assignment"
                      label={t('Assignment')}
                      options={[
                          { value: 'true', label: t('Has active assignment') },
                          { value: 'false', label: t('No active assignment') },
                      ]}
                      value={filters.has_active_assignment}
                      onChange={(value) =>
                          apply({ has_active_assignment: value })
                      }
                  />,
              ]
            : []),
    ];
}
