type Named = { id: number; name: string }[];

export type PrintedCoach = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    photo_path: string | null;
    status: string;
    experience_years: number | null;
    city: string | null;
    active_coached_players_count: number;
    sports: Named;
    training_venues: Named;
};

/** Data the server sends to the print page. The sport and venue are names. */
export type CoachesPrintProps = {
    coaches: PrintedCoach[];
    filters: {
        q: string | null;
        status: string | null;
        sport: string | null;
        training_venue: string | null;
        selected: number;
    };
    printedAt: string;
};
