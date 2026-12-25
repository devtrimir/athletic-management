import type { PlayingAchievementsData } from '@/components/coaches/playing-achievements-section';
import type { CoachedSessionOption } from '@/components/coaches/promotions-tab';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import type { AuditEntry } from '@/components/shared/change-log';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import type { StatusEntry } from '@/components/shared/status-history-card';
import type { RankOption } from '@/lib/ranks';
import type { CoachAchievementsData } from './achievements/types';
import type { SportOption, TierOption } from './sports/types';
import type { CoachShowTab } from './tab-links';
import type { Coach, CoachAssignment } from './types';

/** Data the server sends to the coach profile page. Each tab loads only its own part. */
export type CoachShowProps = {
    coach: Coach;
    activeTab?: CoachShowTab;
    coachTeams?: CoachAssignment[];
    statusHistory?: StatusEntry[];
    auditLog?: AuditEntry[];
    sports?: SportOption[];
    active_team_sports?: ConnectedTeamInfo[];
    tiers?: TierOption[];
    ranks?: (RankOption & { rank_order?: number | null })[];
    coachAchievements?: CoachAchievementsData;
    rewardEvidenceOptions?: CoachedSessionOption[];
    specialAchievements?: SpecialAchievementsData;
    playingAchievements?: PlayingAchievementsData;
};
