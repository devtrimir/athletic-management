import type { PortalAssignment } from '../../portal/types';

export type CoachAssignment = PortalAssignment & {
    training_venue: { name: string };
    /** As YYYY-MM-DD; null before the first record. */
    last_attendance_date: string | null;
};
