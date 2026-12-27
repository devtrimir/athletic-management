import type { RankOption } from '@/lib/ranks';
import type { CoachAssignmentRow, Session, TeamMemberRow } from '../show/types';

export type PrintTeam = {
    id: number;
    name: string;
    in_charge: string | null;
    current_incharge_rank: string | null;
    current_incharge_name: string | null;
    current_incharge_pno: string | null;
    current_incharge_designation: string | null;
    current_incharge_mobile: string | null;
    men_players_count?: number;
    men_gd_players_count?: number;
    men_non_gd_players_count?: number;
    women_players_count?: number;
    women_gd_players_count?: number;
    women_non_gd_players_count?: number;
    players_count?: number;
    coaches_count?: number;
    captains_count?: number;
    reserves_count?: number;
    sport: { id: number; name: string } | null;
    location_label: string | null;
};

export type TeamPrintReport = {
    team: PrintTeam;
    members: TeamMemberRow[];
    removedMembers: TeamMemberRow[];
    coaches: CoachAssignmentRow[];
};

export type Translate = (key: string) => string;

export type TeamPrintPageProps = {
    team: PrintTeam;
    sessions?: Session[];
    selectedSessionId: number | null;
    members?: TeamMemberRow[];
    removedMembers?: TeamMemberRow[];
    coaches?: CoachAssignmentRow[];
    /** Filled when printing from the teams list; the single-team props are then empty. */
    printTeams?: TeamPrintReport[];
    ranks?: RankOption[];
};
