/** An athlete the coach trains. */
export type PortalAssignment = {
    id: number;
    member: { pno: string | null; full_name: string };
    sport: { name: string };
    training_venue?: { name: string };
};
