import { Combobox } from '@/components/combobox';
import { MemberPicker } from '@/components/member-picker';
import { FormField } from '@/components/members/form/form-field';
import { useTranslation } from '@/hooks/use-translation';
import type {
    AssignmentFormOptions,
    CoachOption,
    SportOption,
    VenueOption,
} from './types';
import type { AssignmentFormState } from './use-assignment-form';

// Outside of the component, because MemberPicker expects the same object each time.
const ACTIVE_MEMBERS = { current_status: 'ACTIVE' };

function coachContact({ email, phone }: CoachOption): string {
    return [email, phone].filter(Boolean).join(' · ');
}

/** Who is trained, by whom, where and in which sport. */
export function AssigneeFields({
    form: { data, errors, member, chooseMember, setField },
    options: { externalCoaches, trainingVenues, sports },
}: {
    form: AssignmentFormState;
    options: AssignmentFormOptions;
}) {
    const { t } = useTranslation();

    function choice(option: CoachOption | VenueOption | SportOption) {
        const isActive =
            'status' in option ? option.status === 'active' : option.is_active;

        return {
            value: String(option.id),
            label: option.name,
            badge: t(isActive ? 'Active' : 'Inactive'),
        };
    }

    return (
        <>
            <FormField
                label={t('Member')}
                htmlFor="member_id"
                required
                wide
                error={errors.member_id}
            >
                <MemberPicker
                    id="member_id"
                    value={member}
                    onChange={chooseMember}
                    placeholder={t('Search by PNO or member name')}
                    extraFilters={ACTIVE_MEMBERS}
                />
            </FormField>

            <FormField
                label={t('External coach')}
                htmlFor="external_coach_id"
                required
                wide
                error={errors.external_coach_id}
            >
                <Combobox
                    id="external_coach_id"
                    value={data.external_coach_id}
                    onValueChange={(value) =>
                        setField('external_coach_id', value)
                    }
                    items={externalCoaches.map((coach) => ({
                        ...choice(coach),
                        description: coachContact(coach),
                    }))}
                    placeholder={t('Search coach')}
                    searchPlaceholder={t(
                        'Search by coach name, email, or phone',
                    )}
                    emptyMessage={t('No coach found.')}
                />
            </FormField>

            <FormField
                label={t('Training venue')}
                htmlFor="training_venue_id"
                required
                wide
                error={errors.training_venue_id}
            >
                <Combobox
                    id="training_venue_id"
                    value={data.training_venue_id}
                    onValueChange={(value) =>
                        setField('training_venue_id', value)
                    }
                    items={trainingVenues.map(choice)}
                    placeholder={t('Search venue')}
                    searchPlaceholder={t('Search by venue name')}
                    emptyMessage={t('No venue found.')}
                />
            </FormField>

            <FormField
                label={t('Sport')}
                htmlFor="sport_id"
                required
                wide
                error={errors.sport_id}
            >
                <Combobox
                    id="sport_id"
                    value={data.sport_id}
                    onValueChange={(value) => setField('sport_id', value)}
                    items={sports.map(choice)}
                    placeholder={t('Search sport')}
                    searchPlaceholder={t('Search by sport name')}
                    emptyMessage={t('No sport found.')}
                />
            </FormField>
        </>
    );
}
