import { UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { CoachAssignment } from './types';

export function AthleteField({
    assignments,
    value,
    onChange,
    error,
}: {
    assignments: CoachAssignment[];
    /** Id of the chosen assignment, or an empty string. */
    value: string;
    onChange: (assignmentId: string) => void;
    error?: string;
}) {
    const { t } = useTranslation();
    const selected = assignments.find(
        (assignment) => String(assignment.id) === value,
    );

    return (
        <section className="grid max-w-full min-w-0 gap-3">
            <Label htmlFor="external_coaching_assignment_id">
                {t('Assigned athlete')}
            </Label>
            <input
                type="hidden"
                name="external_coaching_assignment_id"
                value={value}
            />
            <Combobox
                id="external_coaching_assignment_id"
                value={value}
                onValueChange={onChange}
                items={assignments.map(({ id, member, sport, ...rest }) => ({
                    value: String(id),
                    label: member.full_name,
                    badge: sport.name,
                    description: [member.pno, rest.training_venue.name]
                        .filter(Boolean)
                        .join(' · '),
                }))}
                placeholder={t('Search assigned athlete')}
                searchPlaceholder={t('Search by athlete, PNO, venue, or sport')}
                emptyMessage={t('No assigned athlete found.')}
            />
            <SelectedAthlete assignment={selected} />
            <InputError message={error} />
        </section>
    );
}

function SelectedAthlete({ assignment }: { assignment?: CoachAssignment }) {
    const { t } = useTranslation();

    return (
        <div className="max-w-full min-w-0 rounded-lg border bg-muted/20 p-3">
            <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-muted-foreground">
                    <UserRound className="size-4" />
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-medium text-muted-foreground">
                        {t('Selected athlete')}
                    </div>
                    <h2 className="mt-1 truncate text-sm font-semibold">
                        {assignment?.member.full_name ??
                            t('Choose an assigned athlete')}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {assignment ? (
                            <>
                                {assignment.member.pno && (
                                    <Tag>{assignment.member.pno}</Tag>
                                )}
                                <Tag>{assignment.sport.name}</Tag>
                                <Tag>{assignment.training_venue.name}</Tag>
                            </>
                        ) : (
                            <span>
                                {t(
                                    'Search and select the assigned athlete before submitting attendance.',
                                )}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function Tag({ children }: { children: ReactNode }) {
    return (
        <span className="max-w-full rounded-md border bg-background px-2 py-1 break-words">
            {children}
        </span>
    );
}
