/** An athlete the coach trains, with the venue and sport. */
export type CoachAssignment = {
    id: number;
    member: { pno: string | null; full_name: string };
    training_venue: { name: string };
    sport: { name: string };
};
