import type { PortalAssignment } from '../../portal/types';

export type CoachAssignment = PortalAssignment & {
    training_venue: { name: string };
};
