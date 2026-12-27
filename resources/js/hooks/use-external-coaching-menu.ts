import { usePage } from '@inertiajs/react';
import {
    ClipboardCheck,
    Dumbbell,
    MapPinned,
    NotebookTabs,
    UserCog,
} from 'lucide-react';
import ExternalCoachController from '@/actions/App/Http/Controllers/ExternalCoachController';
import ExternalCoachingAssignmentController from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
import ExternalCoachPerformanceUpdateController from '@/actions/App/Http/Controllers/ExternalCoachPerformanceUpdateController';
import ExternalTrainingAttendanceController from '@/actions/App/Http/Controllers/ExternalTrainingAttendanceController';
import TrainingVenueController from '@/actions/App/Http/Controllers/TrainingVenueController';
import { useTranslation } from '@/hooks/use-translation';
import type { Auth, NavItem } from '@/types';

/** The external coaching pages that the user may open. */
export function useExternalCoachingMenu(): NavItem[] {
    const { t } = useTranslation();
    const { auth } = usePage().props as { auth?: Partial<Auth> };
    const permissions = new Set(auth?.permissions ?? []);

    return [
        {
            title: t('External coaches'),
            href: ExternalCoachController.index.url(),
            icon: UserCog,
            permission: 'external-coaches.view',
        },
        {
            title: t('Training venues'),
            href: TrainingVenueController.index.url(),
            icon: MapPinned,
            permission: 'training-venues.view',
        },
        {
            title: t('Assignments'),
            href: ExternalCoachingAssignmentController.index.url(),
            icon: NotebookTabs,
            permission: 'external-coaching-assignments.view',
        },
        {
            title: t('Attendance review'),
            href: ExternalTrainingAttendanceController.index.url(),
            icon: ClipboardCheck,
            permission: 'external-training-attendances.view',
        },
        {
            title: t('Performance review'),
            href: ExternalCoachPerformanceUpdateController.index.url(),
            icon: Dumbbell,
            permission: 'external-coach-performance-updates.view',
        },
    ].filter((item) => permissions.has(item.permission));
}
