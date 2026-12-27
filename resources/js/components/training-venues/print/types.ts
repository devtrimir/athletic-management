import type { TrainingVenue } from '../types';

export type PrintedVenue = Pick<
    TrainingVenue,
    'id' | 'name' | 'code' | 'city' | 'allowed_radius_meters' | 'status'
>;

/** Data the server sends to the print page. The coach and sport are names. */
export type VenuesPrintProps = {
    venues: PrintedVenue[];
    filters: {
        q: string | null;
        status: string | null;
        city: string | null;
        state: string | null;
        coach: string | null;
        sport: string | null;
    };
    printedAt: string;
};
