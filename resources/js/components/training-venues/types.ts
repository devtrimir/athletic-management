export type TrainingVenue = {
    id: number;
    name: string;
    code: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    latitude: string | null;
    longitude: string | null;
    allowed_radius_meters: number;
    status: string;
    remarks: string | null;
};
