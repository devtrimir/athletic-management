import type { EventRecord } from '@/components/events/show/types';
import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type {
    AchievementsData,
    PromotionRow,
} from '@/components/members/show/achievements/types';
import type { ExternalTraining } from '@/components/members/show/external-coaching/types';
import type { Member } from '@/components/members/show/types';
import type { AuditEntry } from '@/components/shared/change-log/types';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { StatusEntry } from '@/components/shared/status-history-card';
import type { RankOption } from '@/lib/ranks';

export type TierLabels = {
    tier_code: string | null;
    tier_label_en?: string | null;
    tier_label_hi?: string | null;
};

export type PrintAchievement = AchievementsData['achievements'][number] & {
    participation_position?: string | number | null;
    event_record: EventRecord | null;
    tournament: TierLabels;
};

export type PrintEvidence = PromotionRow['evidences'][number] & {
    summary: string | null;
    session?: { id: number; name: string } | null;
    tournament?:
        | (TierLabels & {
              id: number;
              name: string;
              date_from: string | null;
              date_to: string | null;
              venue: string | null;
          })
        | null;
    event?: {
        id: number;
        name: string;
        gender_class: string | null;
        event_type?: string | null;
    } | null;
    achievement?: {
        id: number;
        medal_type: string | null;
        position: string | number | null;
    } | null;
};

export type PrintPromotion = Omit<
    PromotionRow,
    'record_type' | 'document' | 'evidences' | 'to_rank'
> & {
    to_rank: string | null;
    /** Left out for team in-charges, whose records need no evidence. */
    evidences?: PrintEvidence[];
};

export type PrintAuditEntry = Pick<
    AuditEntry,
    'id' | 'action' | 'subject' | 'at' | 'changes'
>;

/** Data the server sends to the print preview. Everything but the member and ranks loads later. */
export type MemberPrintPreviewProps = {
    member: Member;
    statusHistory?: StatusEntry[];
    memberTeams?: MemberTeamRow[];
    achievements?: PrintAchievement[];
    specialAchievements?: SpecialAchievementsData;
    externalCoaching?: { assignments: ExternalTraining[] };
    promotions?: PrintPromotion[];
    auditLog?: PrintAuditEntry[];
    ranks?: RankOption[];
};

/** Data the server sends to the printed members list. */
export type MembersPrintProps = {
    columns: string[];
    headings: string[];
    rows: Record<string, string | number | null>[];
    reportMeta: { title: string; printedAt: string };
};
