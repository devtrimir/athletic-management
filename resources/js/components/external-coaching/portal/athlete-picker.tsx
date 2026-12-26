import { Combobox } from '@/components/combobox';
import { useTranslation } from '@/hooks/use-translation';
import type { PortalAssignment } from './types';

/** Both the id for the label and the name under which the form sends the choice. */
export const ATHLETE_FIELD = 'external_coaching_assignment_id';

/** Search box for the athletes of the coach. */
export function AthletePicker({
    assignments,
    sentTodayIds = [],
    value,
    onChange,
    searchPlaceholder,
}: {
    assignments: PortalAssignment[];
    /** Assignments that already have a record for today; the list says so. */
    sentTodayIds?: string[];
    /** Id of the chosen assignment, or an empty string. */
    value: string;
    onChange: (assignmentId: string) => void;
    searchPlaceholder: string;
}) {
    const { t } = useTranslation();

    return (
        <>
            <input type="hidden" name={ATHLETE_FIELD} value={value} />
            <Combobox
                id={ATHLETE_FIELD}
                value={value}
                onValueChange={onChange}
                items={assignments.map((assignment) => ({
                    value: String(assignment.id),
                    label: assignment.member.full_name,
                    badge: assignment.sport.name,
                    description: [
                        assignment.member.pno,
                        assignment.training_venue?.name,
                        sentTodayIds.includes(String(assignment.id)) &&
                            t('Already sent today'),
                    ]
                        .filter(Boolean)
                        .join(' · '),
                }))}
                placeholder={t('Search assigned athlete')}
                searchPlaceholder={searchPlaceholder}
                emptyMessage={t('No assigned athlete found.')}
            />
        </>
    );
}
