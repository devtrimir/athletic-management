import type { ComponentProps } from 'react';
import type { MemberMediaTab } from '@/components/members/member-media-tab';
import type { MemberPerformanceData } from '@/components/members/member-performance-tab';
import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type { AuditEntry } from '@/components/shared/change-log';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { RankOption } from '@/lib/ranks';
import type {
    AchievementsData,
    ParticipationGroup,
    PromotionRow,
} from './achievements/types';
import type { QuickAddOptions } from './quick-add/types';
import type { MemberShowTab } from './tab-links';
import type {
    Alias,
    ExternalCoachingData,
    LinkedCoach,
    Member,
    StatusEntry,
} from './types';

/** Data the server sends to the athlete profile page. Each tab loads only its own part. */
export type MemberShowProps = {
    member: Member;
    linkedCoach?: LinkedCoach | null;
    activeTab?: MemberShowTab;
    statusHistory?: StatusEntry[];
    aliases?: Alias[];
    memberTeams?: MemberTeamRow[];
    participations?: ParticipationGroup[];
    achievementsData?: AchievementsData;
    promotions?: PromotionRow[];
    specialAchievements?: SpecialAchievementsData;
    performance?: MemberPerformanceData;
    externalCoaching?: ExternalCoachingData;
    auditLog?: AuditEntry[];
    media?: ComponentProps<typeof MemberMediaTab>['initialData'];
    ranks?: RankOption[];
} & Partial<QuickAddOptions>;
