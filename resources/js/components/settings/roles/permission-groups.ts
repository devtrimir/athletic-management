import type { LucideIcon } from 'lucide-react';
import {
    ChartColumn,
    Dumbbell,
    Ellipsis,
    Settings,
    Trophy,
    Users,
} from 'lucide-react';

export type Permission = {
    id: number;
    code: string;
    group: string;
    name_hi: string;
    name_en: string;
};

type GroupLabel = { group: string; label: string };

export type PermissionGroup = GroupLabel & { permissions: Permission[] };

type SectionTexts = { icon: LucideIcon; title: string; description: string };

export type PermissionSection = SectionTexts & { groups: PermissionGroup[] };

/** The groups of config/rbac.php, in the order and with the names of the main menu. */
const SECTIONS: (SectionTexts & { groups: GroupLabel[] })[] = [
    {
        icon: Users,
        title: 'People',
        description: 'Athletes, coaches and team prabharis',
        groups: [
            { group: 'members', label: 'Athletes' },
            { group: 'coaches', label: 'Coaches' },
            { group: 'incharges', label: 'Team Prabhari' },
            { group: 'media', label: 'Photos' },
        ],
    },
    {
        icon: Trophy,
        title: 'Teams and tournaments',
        description: 'Teams, tournaments and the sports calendar',
        groups: [
            { group: 'teams', label: 'Teams' },
            { group: 'tournaments', label: 'Tournaments' },
            { group: 'sports_calendars', label: 'Sports calendars' },
        ],
    },
    {
        icon: Dumbbell,
        title: 'External coaching',
        description: 'External coaches, their assignments and reviews',
        groups: [
            { group: 'external_coaches', label: 'External coaches' },
            { group: 'external_coaching_assignments', label: 'Assignments' },
            { group: 'training_venues', label: 'Training venues' },
            {
                group: 'external_training_attendances',
                label: 'Attendance review',
            },
            {
                group: 'external_coach_performance_updates',
                label: 'Performance updates',
            },
        ],
    },
    {
        icon: ChartColumn,
        title: 'Reports and data',
        description: 'Reports, imports and the audit log',
        groups: [
            { group: 'reports', label: 'Reports' },
            { group: 'imports', label: 'Import' },
            { group: 'audit', label: 'Audit logs' },
        ],
    },
    {
        icon: Settings,
        title: 'Administration',
        description: 'Users, settings and reference data',
        groups: [
            { group: 'users', label: 'Users' },
            { group: 'settings', label: 'Settings' },
            { group: 'reference_data', label: 'Reference Data' },
        ],
    },
];

/** Shown first in a group; the others follow by name. */
const COMMON_ACTIONS = ['view', 'create', 'update', 'delete'];

function actionRank(permission: Permission): number {
    const rank = COMMON_ACTIONS.indexOf(permission.code.split('.')[1]);

    return rank === -1 ? COMMON_ACTIONS.length : rank;
}

/** Sorts the permissions into sections. A group without a section is shown last, so none is lost. */
export function permissionSections(
    permissions: Permission[],
): PermissionSection[] {
    const placedGroups = SECTIONS.flatMap(({ groups }) =>
        groups.map(({ group }) => group),
    );
    const otherGroups = new Set(
        permissions
            .map(({ group }) => group)
            .filter((group) => !placedGroups.includes(group)),
    );
    const otherSection = {
        icon: Ellipsis,
        title: 'Other',
        description: 'Permissions without a section',
        groups: [...otherGroups].map((group) => ({
            group,
            label: group.replaceAll('_', ' '),
        })),
    };

    return [...SECTIONS, otherSection]
        .map((section) => ({
            ...section,
            groups: section.groups
                .map((group) => ({
                    ...group,
                    permissions: permissions
                        .filter(
                            (permission) => permission.group === group.group,
                        )
                        .sort((a, b) => actionRank(a) - actionRank(b)),
                }))
                .filter((group) => group.permissions.length > 0),
        }))
        .filter((section) => section.groups.length > 0);
}
