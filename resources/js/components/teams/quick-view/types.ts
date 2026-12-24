import type { RankOption } from '@/lib/ranks';

export type PreviewPlayer = {
    pno: string | null;
    full_name: string | null;
    rank: string | null;
    role: string;
    session_name: string | null;
};

export type PreviewCoach = Omit<PreviewPlayer, 'rank'>;

export type TeamPreview = {
    id: number;
    name: string;
    in_charge: string | null;
    location_label: string | null;
    is_active: boolean;
    players_count: number;
    coaches_count: number;
    sport: { name: string } | null;
    session: { name: string } | null;
    members: PreviewPlayer[];
    coaches: PreviewCoach[];
    ranks: RankOption[];
};
