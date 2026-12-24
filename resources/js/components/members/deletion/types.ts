import type { ReactNode } from 'react';

export type DeletionDialogProps = {
    member: {
        id: number;
        full_name: string;
        member_code: string;
        pno?: string | null;
    };
    trigger?: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSuccess?: () => void;
};

export type DeletionImpact = {
    can_delete: boolean;
    has_connections: boolean;
    summary: {
        active_teams_count: number;
        past_teams_count: number;
        linked_coach: { id: number; name: string; pno: string | null } | null;
        participations_count: number;
        medals: {
            total: number;
            gold: number;
            silver: number;
            bronze: number;
        };
        active_external_coaching_count: number;
        special_achievements_count: number;
        promotions_count: number;
    };
    active_teams: Array<{
        id: number | null;
        name: string | null;
        sport: string | null;
        session: string | null;
        role: string | null;
    }>;
    active_external_coaching: Array<{
        id: number;
        coach_name: string | null;
        sport_name: string | null;
    }>;
};
