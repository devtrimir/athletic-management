import type { AchievementSport } from '@/components/shared/achievements/recorded/types';
import type { AuditEntry } from '@/components/shared/change-log/types';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { RankOption } from '@/lib/ranks';
import type { InchargeAchievementsData } from './achievements/types';
import type { InchargeShowTab } from './tab-links';
import type { Incharge, InchargeAssignment } from './types';

/** Data the server sends to the in-charge profile page. Each tab loads only its own part. */
export type InchargeShowProps = {
    incharge: Incharge;
    /** The older "profile" address shows the overview. */
    activeTab: InchargeShowTab | 'profile';
    summary?: { current_teams_count: number };
    achievements?: InchargeAchievementsData;
    assignments?: InchargeAssignment[];
    auditLog?: AuditEntry[];
    auditLogEndpoint?: string;
    specialAchievements?: SpecialAchievementsData;
    achievement_levels?: string[];
    sports?: AchievementSport[];
    ranks?: RankOption[];
};
