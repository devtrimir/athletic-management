import type { MemberMedia } from '@/components/members/media/types';
import type { MemberTeamRow } from '@/components/members/member-teams-tab';
import type { MemberPerformanceData } from '@/components/members/performance/types';
import type { AuditEntry } from '@/components/shared/change-log/types';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { StatusEntry } from '@/components/shared/status-history-card';
import type { RankOption } from '@/lib/ranks';
import type {
    AchievementsData,
    ParticipationGroup,
    PromotionRow,
} from './achievements/types';
import type { ExternalCoachingData } from './external-coaching/types';
import type { QuickAddOptions } from './quick-add/types';
import type { MemberShowTab } from './tab-links';
import type { Alias, LinkedCoach, Member } from './types';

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
    media?: MemberMedia;
    ranks?: RankOption[];
} & Partial<QuickAddOptions>;
