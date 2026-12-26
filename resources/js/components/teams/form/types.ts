type Option = { id: number; name: string };

export type LocationType = 'unit' | 'district';

export type EditableTeam = Option & {
    location_type: LocationType;
    is_active: boolean;
    sport: Option | null;
    session: Option | null;
    district: Option | null;
    unit: Option | null;
};

/** The lists of the server that the form offers. */
export type TeamFormOptions = {
    sessions: Option[];
    sports: Option[];
    districts: Option[];
    units: (Option & { district_id: number | null })[];
};
