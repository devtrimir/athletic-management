import { Link } from '@inertiajs/react';
import { Eye } from 'lucide-react';
import { LatestOnlyNote } from '@/components/shared/latest-only-note';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { show as athletePage } from '@/routes/external-coach/athletes';
import { Panel } from '../portal/panel';
import { AssignmentRow } from './assignment-row';
import type { DashboardAssignment } from './types';

/** Athletes whose history the sports unit still lets the coach see. */
export function PastAthletes({
    assignments,
    total,
}: {
    /** Only the latest ones. */
    assignments: DashboardAssignment[];
    total: number;
}) {
    const { t } = useTranslation();

    if (assignments.length === 0) {
        return null;
    }

    return (
        <Panel
            title={t('Past athletes')}
            description={t(
                'Training has ended. You can look back at the history, but nothing can be added.',
            )}
        >
            <div className="divide-y">
                {assignments.map((assignment) => (
                    <AssignmentRow key={assignment.id} assignment={assignment}>
                        <div className="flex items-center gap-2 xl:justify-end">
                            <Badge variant="secondary">
                                {t(assignment.status)}
                            </Badge>
                            <Button asChild size="sm" variant="outline">
                                <Link
                                    href={athletePage.url(assignment.member.id)}
                                >
                                    <Eye className="size-4" />
                                    {t('View history')}
                                </Link>
                            </Button>
                        </div>
                    </AssignmentRow>
                ))}
            </div>
            <LatestOnlyNote
                shown={assignments.length}
                total={total}
                hint={t('Search by PNO to find the others.')}
            />
        </Panel>
    );
}
