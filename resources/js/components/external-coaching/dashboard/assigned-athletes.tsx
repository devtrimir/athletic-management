import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ClipboardCheck, Eye, TrendingUp, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes/external-coach';
import { show as athletePage } from '@/routes/external-coach/athletes';
import { index as attendanceForm } from '@/routes/external-coach/attendance';
import { index as performanceForm } from '@/routes/external-coach/performance';
import { EmptyNote, Panel } from '../portal/panel';
import { AssignmentRow } from './assignment-row';
import type { DashboardAssignment } from './types';

export function AssignedAthletes({
    assignments,
    pno,
}: {
    assignments: DashboardAssignment[];
    pno: string;
}) {
    const { t } = useTranslation();

    return (
        <Panel
            title={t('Assigned athletes')}
            description={t(
                'Active external training assignments available for attendance and performance updates.',
            )}
            aside={<PnoSearch pno={pno} />}
            wideAside
        >
            {assignments.length > 0 ? (
                <div className="divide-y">
                    {assignments.map((assignment) => (
                        <AssignmentRow
                            key={assignment.id}
                            assignment={assignment}
                        >
                            <RowActions assignment={assignment} />
                        </AssignmentRow>
                    ))}
                </div>
            ) : (
                <EmptyNote
                    icon={Users}
                    title={t('No assigned athletes')}
                    description={t(
                        'Active assignments created by the sports unit will appear here for attendance and performance reporting.',
                    )}
                />
            )}
        </Panel>
    );
}

function PnoSearch({ pno }: { pno: string }) {
    const { t } = useTranslation();

    return (
        <form
            action={dashboard.url()}
            method="get"
            className="grid gap-2 sm:w-72 sm:grid-cols-[minmax(0,1fr)_auto]"
        >
            <Input
                name="pno"
                defaultValue={pno}
                placeholder={t('Search PNO')}
                inputMode="search"
                className="h-9"
            />
            <Button type="submit" size="sm" className="w-full sm:w-auto">
                {t('Search')}
            </Button>
        </form>
    );
}

function RowActions({ assignment }: { assignment: DashboardAssignment }) {
    const { t } = useTranslation();
    const query = { assignment: assignment.id };

    return (
        <div className="grid grid-cols-3 gap-2 xl:flex xl:justify-end">
            <RowLink
                href={athletePage.url(assignment.member.id)}
                icon={Eye}
                label={t('View')}
            />
            <RowLink
                href={performanceForm.url({ query })}
                icon={TrendingUp}
                label={t('Update')}
            />
            <RowLink
                href={attendanceForm.url({ query })}
                icon={ClipboardCheck}
                label={t('Mark')}
                primary
            />
        </div>
    );
}

function RowLink({
    href,
    icon: Icon,
    label,
    primary = false,
}: {
    href: string;
    icon: LucideIcon;
    label: string;
    primary?: boolean;
}) {
    return (
        <Button
            asChild
            size="sm"
            variant={primary ? 'default' : 'outline'}
            className="w-full lg:w-auto"
        >
            <Link href={href}>
                <Icon className="size-4" />
                {label}
            </Link>
        </Button>
    );
}
