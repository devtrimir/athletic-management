import {
    Deferred,
    Head,
    Link,
    router,
    setLayoutProps,
    useForm,
} from '@inertiajs/react';
import {
    ArrowLeft,
    Camera,
    ChevronDown,
    ChevronRight,
    Download,
    ExternalLink,
    GraduationCap,
    Medal,
    Pencil,
    Plus,
    Printer,
    Search,
    Trash2,
    Upload,
    UserRound,
    Users,
} from 'lucide-react';
import { Fragment, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react';
import {
    destroy as destroyCoachCertification,
    store as storeCoachCertification,
} from '@/actions/App/Http/Controllers/CoachCertificationController';
import {
    destroy,
    edit as editCoach,
    generateAthleteProfile,
    index as coachesIndex,
    show as coachOverview,
} from '@/actions/App/Http/Controllers/CoachController';
import { show as exportCoach } from '@/actions/App/Http/Controllers/CoachExportController';
import {
    destroy as destroyCoachPhoto,
    store as storeCoachPhoto,
} from '@/actions/App/Http/Controllers/CoachPhotoController';
import {
    achievements as coachAchievementsTab,
    assignments as coachAssignments,
    certifications as coachCertifications,
    changelog as coachChangelog,
    media as coachMedia,
    promotions as coachPromotions,
    specialAchievements as coachSpecialAchievementsTab,
    sports as coachSports,
    status as coachStatus,
} from '@/actions/App/Http/Controllers/CoachProfileTabController';
import {
    destroy as destroyCoachSport,
    store as storeCoachSport,
} from '@/actions/App/Http/Controllers/CoachSportController';
import { store as storeCoachStatus } from '@/actions/App/Http/Controllers/CoachStatusController';
import { show as memberShow } from '@/actions/App/Http/Controllers/MemberController';
import { events as memberEvents } from '@/actions/App/Http/Controllers/MemberProfileTabController';
import { CoachPlayingAchievementsSection } from '@/components/coaches/playing-achievements-section';
import type { PlayingAchievementsData } from '@/components/coaches/playing-achievements-section';
import { CoachPromotionsTab } from '@/components/coaches/promotions-tab';
import type {
    CoachPromotion,
    CoachedSessionOption,
} from '@/components/coaches/promotions-tab';
import { CoachSpecialAchievementsTab } from '@/components/coaches/special-achievements-tab';
import type { SpecialAchievementsData } from '@/components/coaches/special-achievements-tab';
import { Combobox } from '@/components/combobox';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { DatePicker } from '@/components/date-picker';
import InputError from '@/components/input-error';
import { RemoveMemberSportDialog } from '@/components/members/remove-member-sport-dialog';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import PlayerCoachBadge from '@/components/player-coach-badge';
import { ChangeLog } from '@/components/shared/change-log';
import type { AuditEntry } from '@/components/shared/change-log';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import { ProfilePhotoLightbox } from '@/components/shared/profile-photo-lightbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { coachRoleLabel, genderLabel } from '@/lib/coach';
import { formatDate, formatDateRange } from '@/lib/dates';
import { resolveRankLabel } from '@/lib/ranks';

type CoachCertification = {
    id: number;
    name: string;
    certificate_type: string | null;
    issuer: string | null;
    issued_at: string | null;
    expired_at?: string | null;
    attachment: {
        preview_url: string;
        download_url: string;
        original_name: string | null;
        mime_type: string | null;
        size_bytes: number | null;
    } | null;
};

type CoachSport = {
    id: number;
    coach_sport_id: number | null;
    name: string;
    is_primary: boolean;
    level_master_id: number | null;
    sport_event: string | null;
    level: string | null;
    effective_from: string | null;
    effective_to: string | null;
    notes: string | null;
};

type AchievementBenefit = {
    id: number;
    benefit_type: string;
    promoted_from_rank: string | null;
    promoted_to_rank: string | null;
    cash_amount: string | null;
    benefit_date: string | null;
    order_reference: string | null;
    remarks: string | null;
};

type CoachAchievementPlayer = {
    achievement_id: number;
    participation_id: number;
    member: {
        id: number;
        full_name: string;
        pno: string | null;
        is_coach?: boolean;
        coach_id?: number | null;
    };
    medal_type: 'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT';
    position: number | null;
    participation_position: number | null;
    remarks: string | null;
    benefits: AchievementBenefit[];
};

type CoachAchievementReward = {
    id: number;
    cash_reward_amount: string | null;
    cash_reward_date: string | null;
    cash_reward_reference: string | null;
};

type CoachAchievementPromotion = {
    id: number;
    to_rank: string | null;
    promotion_date: string | null;
};

type CoachAchievementGroup = {
    id: string;
    session: { id: number; name: string; is_current: boolean };
    team: { id: number; name: string };
    tournament: {
        id: number;
        name: string;
        tier_code: string | null;
        tier_weight: number | null;
        date_from: string | null;
        date_to: string | null;
        venue: string | null;
        sport: { id: number; name: string } | null;
    };
    event: {
        id: number;
        name: string;
        gender_class: string | null;
        discipline: string | null;
        weight_category: string | null;
        event_type?: string | null;
        sport: { id: number; name: string } | null;
    };
    medal_counts: Record<'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT', number>;
    rewards: CoachAchievementReward[];
    promotions: CoachAchievementPromotion[];
    players: CoachAchievementPlayer[];
};

type CoachAchievementTournamentGroup = {
    id: string;
    session: CoachAchievementGroup['session'];
    team: CoachAchievementGroup['team'];
    tournament: CoachAchievementGroup['tournament'];
    rows: CoachAchievementGroup[];
    medalCounts: Record<'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT', number>;
    playerCount: number;
    prizeMoney: number;
    rewardCount: number;
    rewardDates: string[];
    rewardReferences: string[];
    promotionCount: number;
    promotionToRanks: string[];
    promotionDates: string[];
};

type CoachAchievementsData = {
    summary: Record<'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT', number> & {
        total_events: number;
        medal_winning_players: number;
    };
    groups: CoachAchievementGroup[];
};

type SportOption = {
    id: number;
    name: string;
    category?: string | null;
};

type TierOption = {
    id: number;
    code: string;
    label_hi: string;
    label_en: string | null;
    weight: number;
};

type RankOption = {
    code: string;
    name: string;
    short_name: string | null;
    rank_order?: number | null;
};

type CoachAssignment = {
    id: number;
    role: string;
    team_name: string | null;
    session_name: string | null;
    team?: { id: number; name: string } | null;
    session?: { id: number; name: string } | null;
    is_current: boolean;
    assigned_at: string | null;
    removed_at: string | null;
    notes: string | null;
};

type CoachStatusHistory = {
    id: number;
    status: string;
    effective_on: string;
    reason: string | null;
    recorded_by_name: string | null;
};

type Coach = {
    id: number;
    full_name: string;
    display_name: string | null;
    email: string | null;
    gender: string | null;
    date_of_birth: string | null;
    coach_status: string | null;
    bio: string | null;
    address: string | null;
    pno: string | null;
    mobile: string | null;
    photo_path: string | null;
    member_id?: number | null;
    linked_member?: {
        id: number;
        member_code?: string;
        full_name: string;
        pno?: string | null;
        current_status?: string | null;
    } | null;
    nis_master?: {
        id: number;
        code: string | null;
        name: string;
        short_name: string | null;
    } | null;
    team_activity_status?: 'active' | 'inactive';
    rank_master?: {
        id: number;
        code: string | null;
        name: string;
        short_name: string | null;
    } | null;
    certifications?: CoachCertification[];
    promotions?: CoachPromotion[];
    sports?: CoachSport[];
    assignment_history?: CoachAssignment[];
    status_history?: CoachStatusHistory[];
};

type CoachShowTab =
    | 'overview'
    | 'assignments'
    | 'sports'
    | 'certifications'
    | 'achievements'
    | 'special-achievements'
    | 'promotions'
    | 'media'
    | 'changelog'
    | 'status';

const COACH_SHOW_TABS: CoachShowTab[] = [
    'overview',
    'assignments',
    'sports',
    'certifications',
    'achievements',
    'special-achievements',
    'promotions',
    'media',
    'changelog',
    'status',
];

const ALL_COLUMNS = [
    { key: 'pno', label: 'PNO' },
    { key: 'full_name', label: 'Name' },
    { key: 'display_name', label: 'Display Name' },
    { key: 'mobile', label: 'Mobile' },
] as const;

const BASE_STATUS_STYLES: Record<
    string,
    'default' | 'outline' | 'secondary' | 'destructive'
> = {
    ACTIVE: 'default',
    INACTIVE: 'outline',
    RETIRED: 'secondary',
    TRANSFERRED: 'secondary',
    RESIGNED: 'outline',
    DISMISSED: 'destructive',
    DECEASED: 'destructive',
    SUSPENDED: 'destructive',
};

const COACH_STATUSES = [
    'ACTIVE',
    'INACTIVE',
    'TRANSFERRED',
    'RETIRED',
    'RESIGNED',
    'DISMISSED',
    'DECEASED',
    'SUSPENDED',
] as const;
function formatTournamentDateRange(tournament: {
    date_from?: string | null;
    date_to?: string | null;
}): string | null {
    return (
        formatDateRange(tournament.date_from, tournament.date_to, ' - ', '') ||
        null
    );
}

export default function CoachesShow({
    coach,
    activeTab: activeTabProp = 'overview',
    coachTeams,
    statusHistory,
    auditLog,
    sports = [],
    active_team_sports = [],
    tiers = [],
    ranks = [],
    coachAchievements,
    rewardEvidenceOptions = [],
    specialAchievements,
    playingAchievements,
}: {
    coach: Coach;
    activeTab?: CoachShowTab;
    coachTeams?: CoachAssignment[];
    statusHistory?: CoachStatusHistory[];
    auditLog?: AuditEntry[];
    sports?: SportOption[];
    active_team_sports?: ConnectedTeamInfo[];
    tiers?: TierOption[];
    ranks?: RankOption[];
    coachAchievements?: CoachAchievementsData;
    rewardEvidenceOptions?: CoachedSessionOption[];
    specialAchievements?: SpecialAchievementsData;
    playingAchievements?: PlayingAchievementsData;
}) {
    const { t } = useTranslation();

    const [exportOpen, setExportOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [isDeletingCoach, setIsDeletingCoach] = useState(false);
    const [generateAthleteProfileOpen, setGenerateAthleteProfileOpen] =
        useState(false);
    const [generatingAthleteProfile, setGeneratingAthleteProfile] =
        useState(false);
    const [removePhotoOpen, setRemovePhotoOpen] = useState(false);
    const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);
    const [removingCertification, setRemovingCertification] = useState<
        number | null
    >(null);
    const [statusOpen, setStatusOpen] = useState(false);
    const [removingSport, setRemovingSport] = useState<CoachSport | null>(null);
    const [sportDialogOpen, setSportDialogOpen] = useState(false);
    const [editingSport, setEditingSport] = useState<CoachSport | null>(null);
    const [certificationDialogOpen, setCertificationDialogOpen] =
        useState(false);
    const [editingCertification, setEditingCertification] =
        useState<CoachCertification | null>(null);

    const removingConnectedTeams = useMemo(() => {
        if (!removingSport) {
            return [];
        }

        return active_team_sports.filter(
            (team) => String(team.sport_id) === String(removingSport.id),
        );
    }, [removingSport, active_team_sports]);
    const [achievementSearch, setAchievementSearch] = useState('');
    const [achievementSessionFilter, setAchievementSessionFilter] =
        useState('all');
    const [achievementTierFilter, setAchievementTierFilter] = useState('all');
    const [achievementMedalFilter, setAchievementMedalFilter] = useState('all');
    const [expandedAchievementGroups, setExpandedAchievementGroups] = useState<
        string[]
    >([]);
    const [expandedAchievementTournaments, setExpandedAchievementTournaments] =
        useState<string[]>([]);
    const [selectedColumns, setSelectedColumns] = useState<string[]>(
        ALL_COLUMNS.map((c) => c.key),
    );
    const [exportMode, setExportMode] = useState<'print' | 'download'>(
        'download',
    );
    const photoInputRef = useRef<HTMLInputElement | null>(null);
    const sportForm = useForm({
        sport_id: '',
        level_master_id: '',
        level: '',
        sport_event: '',
        is_primary: false,
        effective_from: '',
        effective_to: '',
        notes: '',
    });
    const certificationForm = useForm({
        id: '',
        name: '',
        certificate_type: '',
        issuer: '',
        issued_at: '',
        attachment: null as File | null,
    });
    const activeTab = COACH_SHOW_TABS.includes(activeTabProp)
        ? activeTabProp
        : 'overview';

    setLayoutProps({
        breadcrumbs: [
            { title: t('Coaches'), href: coachesIndex.url() },
            { title: coach.full_name },
        ],
    });

    const printableColumns = useMemo(
        () => ALL_COLUMNS.filter((c) => selectedColumns.includes(c.key)),
        [selectedColumns],
    );

    function exportValue(key: string): string {
        const raw = (coach as Record<string, unknown>)[key];

        return raw === null || raw === '' || raw === undefined
            ? ''
            : String(raw);
    }

    function buildExportUrl(): string {
        const params = new URLSearchParams();

        for (const col of selectedColumns) {
            params.append('columns[]', col);
        }

        return exportCoach.url(coach) + '?' + params.toString();
    }

    function handlePrint() {
        const headers = printableColumns
            .map((c) => `<th>${t(c.label)}</th>`)
            .join('');
        const rows = `<tr>${printableColumns.map((c) => `<td>${exportValue(c.key)}</td>`).join('')}</tr>`;
        const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${t('Coach Profile')}</title><style>body{font-family:sans-serif;font-size:12px;padding:16px}h2{font-size:16px;margin:0 0 12px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:4px 8px;text-align:left}th{background:#f0f0f0;font-weight:600}</style></head><body><h2>${t('Coach Profile')}</h2><table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table><script>window.onload=function(){window.print();window.close();}</script></body></html>`;
        const win = window.open('', '_blank', 'width=900,height=700');

        if (!win) {
            return;
        }

        win.document.write(html);
        win.document.close();
    }

    function handleDelete() {
        setIsDeletingCoach(true);
        router.delete(destroy.url(coach), {
            onFinish: () => setIsDeletingCoach(false),
            onSuccess: () => setDeleteOpen(false),
        });
    }

    function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        router.post(
            storeCoachPhoto.url(coach),
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    event.target.value = '';
                },
            },
        );
    }

    function handleRemovePhoto() {
        router.delete(destroyCoachPhoto.url(coach), {
            preserveScroll: true,
            onSuccess: () => setRemovePhotoOpen(false),
        });
    }

    const detail = (label: string, value: string) => (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm text-foreground">{value}</dd>
        </div>
    );

    const assignmentRows =
        activeTab === 'assignments'
            ? (coachTeams ?? coach.assignment_history ?? [])
            : [];
    const statusRows = statusHistory ?? coach.status_history ?? [];
    const teamActivityStatus = coach.team_activity_status ?? 'inactive';
    const sportItems = sports.map((sport) => ({
        value: String(sport.id),
        label: sport.name,
        badge: sport.category ? t(sport.category) : undefined,
    }));
    const tierItems = tiers.map((tier) => ({
        value: String(tier.id),
        label: tier.label_hi || tier.label_en || tier.code,
    }));
    const achievementGroups = useMemo(
        () => coachAchievements?.groups ?? [],
        [coachAchievements],
    );
    const achievementSummary =
        coachAchievements?.summary ??
        ({
            GOLD: 0,
            SILVER: 0,
            BRONZE: 0,
            MERIT: 0,
            total_events: 0,
            medal_winning_players: 0,
        } satisfies CoachAchievementsData['summary']);
    const achievementSessions = useMemo(
        () =>
            Array.from(
                new Map(
                    achievementGroups.map((group) => [
                        String(group.session.id),
                        group.session.name,
                    ]),
                ),
            ),
        [achievementGroups],
    );
    const achievementTiers = useMemo(
        () =>
            Array.from(
                new Map(
                    achievementGroups.map((group) => [
                        group.tournament.tier_code ?? 'unknown',
                        group.tournament.tier_code ?? t('Unknown'),
                    ]),
                ),
            ),
        [achievementGroups, t],
    );
    const filteredAchievementGroups = useMemo(() => {
        const query = achievementSearch.trim().toLowerCase();

        return achievementGroups.filter((group) => {
            const matchesSession =
                achievementSessionFilter === 'all' ||
                String(group.session.id) === achievementSessionFilter;
            const matchesTier =
                achievementTierFilter === 'all' ||
                (group.tournament.tier_code ?? 'unknown') ===
                    achievementTierFilter;
            const matchesMedal =
                achievementMedalFilter === 'all' ||
                group.players.some(
                    (player) => player.medal_type === achievementMedalFilter,
                );
            const searchable = [
                group.session.name,
                group.team.name,
                group.tournament.name,
                group.tournament.tier_code,
                group.tournament.venue,
                group.event.name,
                group.event.gender_class,
                group.event.discipline,
                group.event.weight_category,
                group.event.sport?.name,
                group.tournament.sport?.name,
                ...group.players.flatMap((player) => [
                    player.member.full_name,
                    player.member.pno,
                    player.medal_type,
                ]),
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return (
                matchesSession &&
                matchesTier &&
                matchesMedal &&
                (query === '' || searchable.includes(query))
            );
        });
    }, [
        achievementGroups,
        achievementMedalFilter,
        achievementSearch,
        achievementSessionFilter,
        achievementTierFilter,
    ]);
    const achievementTournamentGroups = useMemo(() => {
        const groups = new Map<string, CoachAchievementTournamentGroup>();

        for (const group of filteredAchievementGroups) {
            const key = [
                group.session.id,
                group.team.id,
                group.tournament.id,
            ].join(':');
            const existing = groups.get(key) ?? {
                id: key,
                session: group.session,
                team: group.team,
                tournament: group.tournament,
                rows: [],
                medalCounts: {
                    GOLD: 0,
                    SILVER: 0,
                    BRONZE: 0,
                    MERIT: 0,
                },
                playerCount: 0,
                prizeMoney: 0,
                rewardCount: 0,
                rewardDates: [],
                rewardReferences: [],
                promotionCount: 0,
                promotionToRanks: [],
                promotionDates: [],
            };

            existing.rows.push(group);

            if ((group.tournament.tier_code ?? 'OTHER') === 'OTHER') {
                groups.set(key, existing);
                continue;
            }

            existing.playerCount += group.players.length;
            existing.rewardCount += group.rewards.length;

            for (const medal of [
                'GOLD',
                'SILVER',
                'BRONZE',
                'MERIT',
            ] as const) {
                existing.medalCounts[medal] += group.medal_counts[medal];
            }

            existing.prizeMoney += group.players.reduce(
                (total, player) =>
                    total +
                    player.benefits.reduce(
                        (sum, benefit) =>
                            sum + Number(benefit.cash_amount ?? 0),
                        0,
                    ),
                0,
            );
            existing.prizeMoney += group.rewards.reduce(
                (total, reward) =>
                    total + Number(reward.cash_reward_amount ?? 0),
                0,
            );
            existing.rewardDates.push(
                ...group.rewards
                    .map((reward) => reward.cash_reward_date)
                    .filter((date): date is string => Boolean(date)),
            );
            existing.rewardReferences.push(
                ...group.rewards
                    .map((reward) => reward.cash_reward_reference)
                    .filter((reference): reference is string =>
                        Boolean(reference),
                    ),
            );
            existing.promotionCount += group.promotions.length;
            existing.promotionToRanks.push(
                ...group.promotions
                    .map((promotion) => promotion.to_rank)
                    .filter((toRank): toRank is string => Boolean(toRank)),
            );
            existing.promotionDates.push(
                ...group.promotions
                    .map((promotion) => promotion.promotion_date)
                    .filter((date): date is string => Boolean(date)),
            );

            groups.set(key, existing);
        }

        return Array.from(groups.values()).sort((a, b) => {
            const tierWeightDiff =
                (b.tournament.tier_weight ?? 0) -
                (a.tournament.tier_weight ?? 0);

            if (tierWeightDiff !== 0) {
                return tierWeightDiff;
            }

            return (
                (b.tournament.date_from ?? '').localeCompare(
                    a.tournament.date_from ?? '',
                ) || a.tournament.name.localeCompare(b.tournament.name)
            );
        });
    }, [filteredAchievementGroups]);

    function highestMedalLabel(
        medalCounts: Record<'GOLD' | 'SILVER' | 'BRONZE' | 'MERIT', number>,
    ): string {
        const medal = (['GOLD', 'SILVER', 'BRONZE', 'MERIT'] as const).find(
            (name) => medalCounts[name] > 0,
        );

        return medal ? `${t(medal)}: ${medalCounts[medal]}` : '—';
    }

    function toggleAchievementTournament(tournamentId: string): void {
        setExpandedAchievementTournaments((current) =>
            current.includes(tournamentId)
                ? current.filter((id) => id !== tournamentId)
                : [...current, tournamentId],
        );
    }
    function medalBadgeClass(medal: string): string {
        switch (medal) {
            case 'GOLD':
                return 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200';
            case 'SILVER':
                return 'border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';
            case 'BRONZE':
                return 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950/30 dark:text-orange-200';
            default:
                return 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-200';
        }
    }

    function memberAchievementUrl(
        player: CoachAchievementPlayer,
        group: CoachAchievementGroup,
    ): string {
        return `${memberEvents.url(player.member, {
            query: {
                highlight_achievement: player.achievement_id,
                highlight_event: group.event.id,
                highlight_participation: player.participation_id,
            },
        })}#achievement-${player.achievement_id}`;
    }

    function toggleAchievementGroup(groupId: string): void {
        setExpandedAchievementGroups((current) =>
            current.includes(groupId)
                ? current.filter((id) => id !== groupId)
                : [...current, groupId],
        );
    }

    function resetCertificationForm() {
        setEditingCertification(null);
        certificationForm.setData({
            id: '',
            name: '',
            certificate_type: '',
            issuer: '',
            issued_at: '',
            attachment: null,
        });
        certificationForm.clearErrors();
    }

    function openAddCertificationDialog() {
        resetCertificationForm();
        setCertificationDialogOpen(true);
    }

    function openEditCertificationDialog(certification: CoachCertification) {
        setEditingCertification(certification);
        certificationForm.setData({
            id: String(certification.id),
            name: certification.name,
            certificate_type: certification.certificate_type ?? '',
            issuer: certification.issuer ?? '',
            issued_at: certification.issued_at
                ? certification.issued_at.split('T')[0].split(' ')[0]
                : '',
            attachment: null,
        });
        certificationForm.clearErrors();
        setCertificationDialogOpen(true);
    }

    function submitCertification(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        certificationForm.transform((data) => ({
            ...data,
            id: data.id || null,
            certificate_type: data.certificate_type || null,
            issuer: data.issuer || null,
            issued_at: data.issued_at || null,
        }));

        certificationForm.post(storeCoachCertification.url(coach), {
            preserveScroll: true,
            onSuccess: () => {
                setCertificationDialogOpen(false);
                resetCertificationForm();
            },
        });
    }

    function removeCertification(certificationId: number) {
        router.delete(
            destroyCoachCertification.url({
                coach,
                certification: certificationId,
            }),
            { preserveScroll: true },
        );
    }

    function resetSportForm() {
        setEditingSport(null);
        sportForm.setData({
            sport_id: '',
            level_master_id: '',
            level: '',
            sport_event: '',
            is_primary: false,
            effective_from: '',
            effective_to: '',
            notes: '',
        });
        sportForm.clearErrors();
    }

    function openAddSportDialog() {
        resetSportForm();
        setSportDialogOpen(true);
    }

    function openEditSportDialog(sport: CoachSport) {
        setEditingSport(sport);
        sportForm.setData({
            sport_id: String(sport.id),
            level_master_id: sport.level_master_id
                ? String(sport.level_master_id)
                : '',
            level: sport.level ?? '',
            sport_event: sport.sport_event ?? '',
            is_primary: sport.is_primary,
            effective_from: sport.effective_from ?? '',
            effective_to: sport.effective_to ?? '',
            notes: sport.notes ?? '',
        });
        sportForm.clearErrors();
        setSportDialogOpen(true);
    }

    function submitSport(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        sportForm.transform((data) => ({
            ...data,
            sport_id: data.sport_id,
            level_master_id: data.level_master_id || null,
            level: data.level || null,
            sport_event: data.sport_event || null,
            effective_from: data.effective_from || null,
            effective_to: data.effective_to || null,
            notes: data.notes || null,
        }));

        sportForm.post(storeCoachSport.url(coach), {
            preserveScroll: true,
            onSuccess: () => {
                setSportDialogOpen(false);
                resetSportForm();
            },
        });
    }

    function removeSport(coachSportId: number | null) {
        if (coachSportId === null) {
            return;
        }

        router.delete(
            destroyCoachSport.url({
                coach,
                coachSport: coachSportId,
            }),
            { preserveScroll: true },
        );
    }

    return (
        <>
            <Head title={coach.full_name} />

            <div className="space-y-6">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            {coach.full_name}
                        </h1>
                        {coach.display_name ? (
                            <p className="text-sm text-muted-foreground">
                                {coach.display_name}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex shrink-0 flex-wrap justify-end gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={coachesIndex.url()}>
                                <ArrowLeft className="mr-1.5 h-4 w-4" />
                                {t('Back')}
                            </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={`/coaches/${coach.id}/preview`}
                                target="_blank"
                            >
                                <Printer className="mr-1.5 h-4 w-4" />
                                {t('Print preview')}
                            </Link>
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setExportMode('download');
                                setExportOpen(true);
                            }}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            {t('Export')}
                        </Button>
                        {coach.member_id ? (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={memberShow.url(coach.member_id)}>
                                    <UserRound className="mr-1.5 h-4 w-4" />
                                    {t('Athlete Profile')}
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    setGenerateAthleteProfileOpen(true)
                                }
                            >
                                <UserRound className="mr-1.5 h-4 w-4" />
                                {t('Generate Athlete Profile')}
                            </Button>
                        )}
                        <Button variant="outline" size="sm" asChild>
                            <Link href={editCoach.url(coach)}>{t('Edit')}</Link>
                        </Button>
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteOpen(true)}
                        >
                            {t('Delete')}
                        </Button>
                    </div>
                </div>

                <div className="rounded-xl border bg-card p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                                {coach.photo_path ? (
                                    <button
                                        type="button"
                                        className="h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() =>
                                            setPhotoLightboxOpen(true)
                                        }
                                        aria-label={`View photo of ${coach.full_name}`}
                                    >
                                        <img
                                            src={`/storage/${coach.photo_path}`}
                                            alt={coach.full_name}
                                            className="h-full w-full object-cover transition-opacity hover:opacity-90"
                                        />
                                    </button>
                                ) : (
                                    <Camera className="h-7 w-7 text-muted-foreground" />
                                )}
                            </div>
                            <div className="space-y-2">
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        variant={
                                            teamActivityStatus === 'active'
                                                ? 'default'
                                                : 'outline'
                                        }
                                    >
                                        {teamActivityStatus === 'active'
                                            ? t('Active')
                                            : t('Inactive')}
                                    </Badge>
                                    {coach.coach_status ? (
                                        <Badge variant="outline">
                                            {t('Profile')}:{' '}
                                            {t(coach.coach_status)}
                                        </Badge>
                                    ) : null}
                                    {coach.linked_member && (
                                        <PlayerCoachBadge
                                            memberId={coach.linked_member.id}
                                            memberName={
                                                coach.linked_member.full_name
                                            }
                                            pno={coach.linked_member.pno}
                                            variant="chip"
                                        />
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    {coach.pno
                                        ? `${t('PNO')}: ${coach.pno}`
                                        : t('Coach profile')}
                                </p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <input
                                ref={photoInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={handlePhotoChange}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => photoInputRef.current?.click()}
                            >
                                <Camera className="mr-1.5 h-4 w-4" />
                                {t('Upload photo')}
                            </Button>
                            {coach.photo_path ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setRemovePhotoOpen(true)}
                                >
                                    <Trash2 className="mr-1.5 h-4 w-4" />
                                    {t('Remove photo')}
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </div>

                <Tabs value={activeTab}>
                    <TabsList className="flex-wrap justify-start overflow-x-visible">
                        <TabsTrigger value="overview" asChild>
                            <Link href={coachOverview.url(coach)}>
                                {t('Overview')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="assignments" asChild>
                            <Link href={coachAssignments.url(coach)}>
                                {t('Teams')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="sports" asChild>
                            <Link href={coachSports.url(coach)}>
                                {t('Sports')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="certifications" asChild>
                            <Link href={coachCertifications.url(coach)}>
                                {t('Certifications')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="achievements" asChild>
                            <Link href={coachAchievementsTab.url(coach)}>
                                {t('Achievements')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="special-achievements" asChild>
                            <Link
                                href={coachSpecialAchievementsTab.url(coach)}
                                prefetch
                            >
                                {t('Special achievements')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="promotions" asChild>
                            <Link href={coachPromotions.url(coach)}>
                                {t('Promotions & Rewards')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="media" asChild>
                            <Link href={coachMedia.url(coach)}>
                                {t('Media')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="changelog" asChild>
                            <Link href={coachChangelog.url(coach)}>
                                {t('Change log')}
                            </Link>
                        </TabsTrigger>
                        <TabsTrigger value="status" asChild>
                            <Link href={coachStatus.url(coach)}>
                                {t('Status history')}
                            </Link>
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview">
                        <div className="space-y-4">
                            <div className="rounded-xl border bg-card p-6">
                                <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {detail(
                                        t('Display name'),
                                        coach.display_name ?? '',
                                    )}
                                    {detail(
                                        t('NIS info'),
                                        coach.nis_master?.name ?? '',
                                    )}
                                    {detail(
                                        t('Rank'),
                                        coach.rank_master?.name ?? '',
                                    )}
                                    {detail(t('Email'), coach.email ?? '')}
                                    {detail(
                                        t('Gender'),
                                        genderLabel(coach.gender, t),
                                    )}
                                    {detail(
                                        t('Date of birth'),
                                        formatDate(coach.date_of_birth, '—'),
                                    )}
                                    {detail(t('Address'), coach.address ?? '')}
                                    {detail(
                                        t('Team status'),
                                        teamActivityStatus === 'active'
                                            ? t('Active')
                                            : t('Inactive'),
                                    )}
                                    {detail(
                                        t('Profile status'),
                                        coach.coach_status ?? '',
                                    )}
                                    {detail(t('PNO'), coach.pno ?? '')}
                                    {detail(t('Mobile'), coach.mobile ?? '')}
                                </dl>
                            </div>

                            {coach.linked_member && (
                                <div className="rounded-xl border bg-card p-6">
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                <UserRound className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="text-base font-semibold text-foreground">
                                                        {t(
                                                            'Linked Athlete Identity',
                                                        )}
                                                    </h3>
                                                    <PlayerCoachBadge
                                                        memberId={
                                                            coach.linked_member
                                                                .id
                                                        }
                                                        memberName={
                                                            coach.linked_member
                                                                .full_name
                                                        }
                                                        pno={
                                                            coach.linked_member
                                                                .pno
                                                        }
                                                    />
                                                </div>
                                                <p className="text-xs text-muted-foreground">
                                                    {t(
                                                        'This coach also participates as an active player/athlete in sports tournaments.',
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                        >
                                            <Link
                                                href={memberShow.url(
                                                    coach.linked_member.id,
                                                )}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                                {t('View Athlete Profile')}
                                            </Link>
                                        </Button>
                                    </div>
                                    <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-3">
                                        <div>
                                            <dt className="text-xs font-medium text-muted-foreground">
                                                {t('Athlete Name')}
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium">
                                                {coach.linked_member.full_name}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-muted-foreground">
                                                {t('PNO')}
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium">
                                                {coach.linked_member.pno || '—'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-xs font-medium text-muted-foreground">
                                                {t('Current Status')}
                                            </dt>
                                            <dd className="mt-1 text-sm font-medium">
                                                {coach.linked_member
                                                    .current_status ||
                                                    t('Active')}
                                            </dd>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </TabsContent>

                    <TabsContent value="certifications">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-semibold">
                                        {t('Certifications')}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'Manage certifications without editing the full coach profile.',
                                        )}
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={openAddCertificationDialog}
                                >
                                    <Plus className="mr-1.5 h-4 w-4" />
                                    {t('Add certification')}
                                </Button>
                            </div>

                            <div className="rounded-xl border bg-card">
                                {(coach.certifications ?? []).length === 0 ? (
                                    <p className="p-4 text-sm text-muted-foreground">
                                        {t('No certifications yet.')}
                                    </p>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <SerialHead />
                                                <TableHead>
                                                    {t('Name')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Type')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Issuer')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Issued')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Attachment')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Actions')}
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {(coach.certifications ?? []).map(
                                                (certification, index) => (
                                                    <TableRow
                                                        key={certification.id}
                                                    >
                                                        <SerialCell
                                                            number={index + 1}
                                                        />
                                                        <TableCell className="font-medium">
                                                            {certification.name}
                                                        </TableCell>
                                                        <TableCell>
                                                            {certification.certificate_type ??
                                                                ''}
                                                        </TableCell>
                                                        <TableCell>
                                                            {certification.issuer ??
                                                                ''}
                                                        </TableCell>
                                                        <TableCell>
                                                            {formatDate(
                                                                certification.issued_at,
                                                                '—',
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {certification.attachment ? (
                                                                <ConfidentialDocumentPreview
                                                                    document={
                                                                        certification.attachment
                                                                    }
                                                                    triggerLabel={t(
                                                                        'View document',
                                                                    )}
                                                                />
                                                            ) : (
                                                                <span className="text-muted-foreground">
                                                                    —
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-1">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        openEditCertificationDialog(
                                                                            certification,
                                                                        )
                                                                    }
                                                                >
                                                                    <Pencil className="mr-1.5 h-4 w-4" />
                                                                    {t('Edit')}
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        setRemovingCertification(
                                                                            certification.id,
                                                                        )
                                                                    }
                                                                >
                                                                    {t(
                                                                        'Remove',
                                                                    )}
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )}
                                        </TableBody>
                                    </Table>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="sports">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-sm font-semibold">
                                        {t('Sports')}
                                    </h2>
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'Manage sport specializations without editing the full coach profile.',
                                        )}
                                    </p>
                                </div>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={openAddSportDialog}
                                >
                                    <Plus className="mr-1.5 h-4 w-4" />
                                    {t('Add sport')}
                                </Button>
                            </div>

                            <div className="rounded-xl border bg-card">
                                {(coach.sports ?? []).length === 0 ? (
                                    <p className="p-4 text-sm text-muted-foreground">
                                        {t('No sports specialization yet.')}
                                    </p>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <SerialHead />
                                                <TableHead>
                                                    {t('Sport')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Primary')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Level')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Event / Weight')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('From')}
                                                </TableHead>
                                                <TableHead>{t('To')}</TableHead>
                                                <TableHead>
                                                    {t('Notes')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Actions')}
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {(coach.sports ?? []).map(
                                                (sport, index) => {
                                                    const isSportActiveInTeam =
                                                        active_team_sports.some(
                                                            (team) =>
                                                                String(
                                                                    team.sport_id,
                                                                ) ===
                                                                String(
                                                                    sport.id,
                                                                ),
                                                        );

                                                    return (
                                                        <TableRow
                                                            key={sport.id}
                                                        >
                                                            <SerialCell
                                                                number={
                                                                    index + 1
                                                                }
                                                            />
                                                            <TableCell className="font-medium">
                                                                <div className="flex items-center gap-2">
                                                                    <span>
                                                                        {
                                                                            sport.name
                                                                        }
                                                                    </span>
                                                                    {isSportActiveInTeam && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="border-amber-300 bg-amber-50 text-[10px] text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                                                                        >
                                                                            <Users className="mr-1 h-3 w-3" />
                                                                            {t(
                                                                                'Active in team',
                                                                            )}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </TableCell>
                                                            <TableCell>
                                                                {sport.is_primary
                                                                    ? t('Yes')
                                                                    : t('No')}
                                                            </TableCell>
                                                            <TableCell>
                                                                {sport.level ??
                                                                    ''}
                                                            </TableCell>
                                                            <TableCell>
                                                                {sport.sport_event ??
                                                                    ''}
                                                            </TableCell>
                                                            <TableCell>
                                                                {formatDate(
                                                                    sport.effective_from,
                                                                    '—',
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {formatDate(
                                                                    sport.effective_to,
                                                                    '—',
                                                                )}
                                                            </TableCell>
                                                            <TableCell>
                                                                {sport.notes ??
                                                                    ''}
                                                            </TableCell>
                                                            <TableCell className="text-right">
                                                                <div className="flex justify-end gap-1">
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            openEditSportDialog(
                                                                                sport,
                                                                            )
                                                                        }
                                                                    >
                                                                        <Pencil className="mr-1.5 h-4 w-4" />
                                                                        {t(
                                                                            'Edit',
                                                                        )}
                                                                    </Button>
                                                                    {sport.coach_sport_id !==
                                                                    null ? (
                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                                            onClick={() =>
                                                                                setRemovingSport(
                                                                                    sport,
                                                                                )
                                                                            }
                                                                        >
                                                                            <Trash2 className="mr-1.5 h-4 w-4" />
                                                                            {t(
                                                                                'Remove',
                                                                            )}
                                                                        </Button>
                                                                    ) : null}
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                },
                                            )}
                                        </TableBody>
                                    </Table>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="assignments">
                        <div className="rounded-xl border bg-card">
                            <Deferred
                                data="coachTeams"
                                fallback={
                                    <div className="space-y-2 p-4">
                                        {[1, 2, 3].map((n) => (
                                            <div
                                                key={n}
                                                className="h-12 w-full animate-pulse rounded bg-muted"
                                            />
                                        ))}
                                    </div>
                                }
                            >
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <SerialHead />
                                            <TableHead>{t('Team')}</TableHead>
                                            <TableHead>
                                                {t('Session')}
                                            </TableHead>
                                            <TableHead>{t('Role')}</TableHead>
                                            <TableHead>
                                                {t('Current')}
                                            </TableHead>
                                            <TableHead>
                                                {t('Assigned')}
                                            </TableHead>
                                            <TableHead>
                                                {t('Removed')}
                                            </TableHead>
                                            <TableHead>{t('Notes')}</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {assignmentRows.length > 0 ? (
                                            assignmentRows.map(
                                                (assignment, index) => (
                                                    <TableRow
                                                        key={assignment.id}
                                                    >
                                                        <SerialCell
                                                            number={index + 1}
                                                        />
                                                        <TableCell>
                                                            {assignment.team_name ??
                                                                assignment.team
                                                                    ?.name ??
                                                                ''}
                                                        </TableCell>
                                                        <TableCell>
                                                            {assignment.session_name ??
                                                                assignment
                                                                    .session
                                                                    ?.name ??
                                                                ''}
                                                        </TableCell>
                                                        <TableCell>
                                                            {coachRoleLabel(
                                                                assignment.role,
                                                                t,
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {assignment.is_current
                                                                ? t('Current')
                                                                : t(
                                                                      'Historical',
                                                                  )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {formatDate(
                                                                assignment.assigned_at,
                                                                '—',
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {formatDate(
                                                                assignment.removed_at,
                                                                '—',
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            {assignment.notes ??
                                                                ''}
                                                        </TableCell>
                                                    </TableRow>
                                                ),
                                            )
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={8}
                                                    className="text-center text-muted-foreground"
                                                >
                                                    {t('No assignments yet.')}
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </Deferred>
                        </div>
                    </TabsContent>

                    <TabsContent value="achievements">
                        <div className="space-y-4 rounded-xl border bg-card p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                    <h3 className="text-sm font-semibold">
                                        {t('Coached player achievements')}
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        {t(
                                            'Medals earned by players from teams coached by this coach in the matching session.',
                                        )}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="outline">
                                        {achievementSummary.total_events}{' '}
                                        {t('events')}
                                    </Badge>
                                    <Badge variant="outline">
                                        {
                                            achievementSummary.medal_winning_players
                                        }{' '}
                                        {t('players')}
                                    </Badge>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {(
                                    [
                                        'GOLD',
                                        'SILVER',
                                        'BRONZE',
                                        'MERIT',
                                    ] as const
                                ).map((medal) => (
                                    <div
                                        key={medal}
                                        className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2"
                                    >
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium ${medalBadgeClass(medal)}`}
                                        >
                                            <Medal className="h-3.5 w-3.5" />
                                            {t(medal)}
                                        </span>
                                        <span className="text-lg font-semibold">
                                            {achievementSummary[medal]}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <div className="grid gap-3 md:grid-cols-[1fr_11rem_11rem_11rem]">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        value={achievementSearch}
                                        onChange={(event) =>
                                            setAchievementSearch(
                                                event.target.value,
                                            )
                                        }
                                        placeholder={t(
                                            'Search teams, events, players…',
                                        )}
                                        className="pl-9"
                                    />
                                </div>
                                <Select
                                    value={achievementSessionFilter}
                                    onValueChange={setAchievementSessionFilter}
                                >
                                    <SelectTrigger>
                                        <SelectValue
                                            placeholder={t('Session')}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            {t('All sessions')}
                                        </SelectItem>
                                        {achievementSessions.map(
                                            ([id, name]) => (
                                                <SelectItem key={id} value={id}>
                                                    {name}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={achievementTierFilter}
                                    onValueChange={setAchievementTierFilter}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Tier')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            {t('All tiers')}
                                        </SelectItem>
                                        {achievementTiers.map(([id, name]) => (
                                            <SelectItem key={id} value={id}>
                                                {name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select
                                    value={achievementMedalFilter}
                                    onValueChange={setAchievementMedalFilter}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('Medal')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            {t('All medals')}
                                        </SelectItem>
                                        {(
                                            [
                                                'GOLD',
                                                'SILVER',
                                                'BRONZE',
                                                'MERIT',
                                            ] as const
                                        ).map((medal) => (
                                            <SelectItem
                                                key={medal}
                                                value={medal}
                                            >
                                                {t(medal)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {achievementGroups.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t(
                                        'No coached player achievements recorded yet.',
                                    )}
                                </div>
                            ) : filteredAchievementGroups.length === 0 ? (
                                <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                                    {t('No results')}
                                </div>
                            ) : (
                                <div className="overflow-x-auto rounded-xl border">
                                    <Table className="text-xs [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>
                                                    {t('S.No.')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Tournament')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Tier')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Session')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Team')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Events')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Players')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Highest medal')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Prize given')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Prize type')}
                                                </TableHead>
                                                <TableHead className="text-right">
                                                    {t('Prize money')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Prize date')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Promoted')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('New rank')}
                                                </TableHead>
                                                <TableHead>
                                                    {t('Promotion date')}
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {achievementTournamentGroups.map(
                                                (tournamentGroup, index) => {
                                                    const expanded =
                                                        expandedAchievementTournaments.includes(
                                                            tournamentGroup.id,
                                                        );
                                                    let rowNumber = 0;

                                                    return (
                                                        <Fragment
                                                            key={
                                                                tournamentGroup.id
                                                            }
                                                        >
                                                            <TableRow
                                                                className="cursor-pointer align-top hover:bg-muted/40"
                                                                onClick={() =>
                                                                    toggleAchievementTournament(
                                                                        tournamentGroup.id,
                                                                    )
                                                                }
                                                            >
                                                                <TableCell>
                                                                    <div className="flex items-center gap-1.5">
                                                                        {expanded ? (
                                                                            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                                                        ) : (
                                                                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                                                        )}
                                                                        {index +
                                                                            1}
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div className="min-w-52 space-y-1">
                                                                        <div className="font-medium">
                                                                            {
                                                                                tournamentGroup
                                                                                    .tournament
                                                                                    .name
                                                                            }
                                                                        </div>
                                                                        <div className="text-muted-foreground">
                                                                            {[
                                                                                tournamentGroup
                                                                                    .tournament
                                                                                    .venue,
                                                                                formatTournamentDateRange(
                                                                                    tournamentGroup.tournament,
                                                                                ),
                                                                            ]
                                                                                .filter(
                                                                                    Boolean,
                                                                                )
                                                                                .join(
                                                                                    ' · ',
                                                                                ) ||
                                                                                '—'}
                                                                        </div>
                                                                    </div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Badge variant="outline">
                                                                        {tournamentGroup
                                                                            .tournament
                                                                            .tier_code ??
                                                                            t(
                                                                                'Unknown',
                                                                            )}
                                                                    </Badge>
                                                                </TableCell>
                                                                <TableCell>
                                                                    {
                                                                        tournamentGroup
                                                                            .session
                                                                            .name
                                                                    }
                                                                </TableCell>
                                                                <TableCell>
                                                                    {
                                                                        tournamentGroup
                                                                            .team
                                                                            .name
                                                                    }
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    {
                                                                        tournamentGroup
                                                                            .rows
                                                                            .length
                                                                    }
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    {
                                                                        tournamentGroup.playerCount
                                                                    }
                                                                </TableCell>
                                                                <TableCell>
                                                                    {highestMedalLabel(
                                                                        tournamentGroup.medalCounts,
                                                                    )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {tournamentGroup.rewardCount >
                                                                    0
                                                                        ? t(
                                                                              'Yes',
                                                                          )
                                                                        : t(
                                                                              'No',
                                                                          )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {tournamentGroup.rewardCount >
                                                                    0
                                                                        ? t(
                                                                              'Cash reward',
                                                                          )
                                                                        : '—'}
                                                                </TableCell>
                                                                <TableCell className="text-right">
                                                                    {tournamentGroup.prizeMoney >
                                                                    0
                                                                        ? `₹${tournamentGroup.prizeMoney.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                                                                        : '—'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {Array.from(
                                                                        new Set(
                                                                            tournamentGroup.rewardDates,
                                                                        ),
                                                                    )
                                                                        .map(
                                                                            (
                                                                                d,
                                                                            ) =>
                                                                                formatDate(
                                                                                    d,
                                                                                ),
                                                                        )
                                                                        .join(
                                                                            ', ',
                                                                        ) ||
                                                                        '—'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {tournamentGroup.promotionCount >
                                                                    0
                                                                        ? t(
                                                                              'Yes',
                                                                          )
                                                                        : t(
                                                                              'No',
                                                                          )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {Array.from(
                                                                        new Set(
                                                                            tournamentGroup.promotionToRanks,
                                                                        ),
                                                                    )
                                                                        .map(
                                                                            (
                                                                                rank,
                                                                            ) =>
                                                                                resolveRankLabel(
                                                                                    rank,
                                                                                    ranks,
                                                                                    '',
                                                                                ) ||
                                                                                rank,
                                                                        )
                                                                        .join(
                                                                            ', ',
                                                                        ) ||
                                                                        '—'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    {Array.from(
                                                                        new Set(
                                                                            tournamentGroup.promotionDates,
                                                                        ),
                                                                    )
                                                                        .map(
                                                                            (
                                                                                d,
                                                                            ) =>
                                                                                formatDate(
                                                                                    d,
                                                                                ),
                                                                        )
                                                                        .join(
                                                                            ', ',
                                                                        ) ||
                                                                        '—'}
                                                                </TableCell>
                                                            </TableRow>
                                                            {expanded ? (
                                                                <TableRow>
                                                                    <TableCell
                                                                        colSpan={
                                                                            15
                                                                        }
                                                                        className="bg-muted/20 p-0"
                                                                    >
                                                                        <Table className="text-xs [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5">
                                                                            <TableHeader>
                                                                                <TableRow>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'S.No.',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'Event',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'Date',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'Gender',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'Event type',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead>
                                                                                        {t(
                                                                                            'Medals',
                                                                                        )}
                                                                                    </TableHead>
                                                                                    <TableHead className="text-right">
                                                                                        {t(
                                                                                            'Players',
                                                                                        )}
                                                                                    </TableHead>
                                                                                </TableRow>
                                                                            </TableHeader>
                                                                            <TableBody>
                                                                                {tournamentGroup.rows.map(
                                                                                    (
                                                                                        group,
                                                                                    ) => {
                                                                                        const expanded =
                                                                                            expandedAchievementGroups.includes(
                                                                                                group.id,
                                                                                            );

                                                                                        return (
                                                                                            <Fragment
                                                                                                key={
                                                                                                    group.id
                                                                                                }
                                                                                            >
                                                                                                <TableRow
                                                                                                    className="cursor-pointer align-top hover:bg-muted/40"
                                                                                                    onClick={() =>
                                                                                                        toggleAchievementGroup(
                                                                                                            group.id,
                                                                                                        )
                                                                                                    }
                                                                                                >
                                                                                                    <TableCell>
                                                                                                        <div className="flex items-center gap-1.5">
                                                                                                            {expanded ? (
                                                                                                                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                                                                                            ) : (
                                                                                                                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                                                                                            )}
                                                                                                            {
                                                                                                                ++rowNumber
                                                                                                            }
                                                                                                        </div>
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        <div className="max-w-[14rem] space-y-1">
                                                                                                            <div className="font-medium">
                                                                                                                {
                                                                                                                    group
                                                                                                                        .event
                                                                                                                        .name
                                                                                                                }
                                                                                                            </div>
                                                                                                            {group
                                                                                                                .event
                                                                                                                .discipline ||
                                                                                                            group
                                                                                                                .event
                                                                                                                .weight_category ? (
                                                                                                                <p className="text-xs text-muted-foreground">
                                                                                                                    {[
                                                                                                                        group
                                                                                                                            .event
                                                                                                                            .discipline,
                                                                                                                        group
                                                                                                                            .event
                                                                                                                            .weight_category,
                                                                                                                    ]
                                                                                                                        .filter(
                                                                                                                            Boolean,
                                                                                                                        )
                                                                                                                        .join(
                                                                                                                            ' · ',
                                                                                                                        )}
                                                                                                                </p>
                                                                                                            ) : null}
                                                                                                        </div>
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        {formatTournamentDateRange(
                                                                                                            group.tournament,
                                                                                                        ) ??
                                                                                                            t(
                                                                                                                'No date',
                                                                                                            )}
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        {group
                                                                                                            .event
                                                                                                            .gender_class
                                                                                                            ? t(
                                                                                                                  group
                                                                                                                      .event
                                                                                                                      .gender_class,
                                                                                                              )
                                                                                                            : '—'}
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        <Badge variant="secondary">
                                                                                                            {group
                                                                                                                .event
                                                                                                                .event_type ===
                                                                                                            'team'
                                                                                                                ? t(
                                                                                                                      'Team',
                                                                                                                  )
                                                                                                                : t(
                                                                                                                      'Individual',
                                                                                                                  )}
                                                                                                        </Badge>
                                                                                                    </TableCell>
                                                                                                    <TableCell>
                                                                                                        <div className="flex flex-wrap gap-1.5">
                                                                                                            {(
                                                                                                                [
                                                                                                                    'GOLD',
                                                                                                                    'SILVER',
                                                                                                                    'BRONZE',
                                                                                                                    'MERIT',
                                                                                                                ] as const
                                                                                                            ).map(
                                                                                                                (
                                                                                                                    medal,
                                                                                                                ) =>
                                                                                                                    group
                                                                                                                        .medal_counts[
                                                                                                                        medal
                                                                                                                    ] >
                                                                                                                    0 ? (
                                                                                                                        <span
                                                                                                                            key={
                                                                                                                                medal
                                                                                                                            }
                                                                                                                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${medalBadgeClass(medal)}`}
                                                                                                                        >
                                                                                                                            {t(
                                                                                                                                medal,
                                                                                                                            )}

                                                                                                                            :{' '}
                                                                                                                            {
                                                                                                                                group
                                                                                                                                    .medal_counts[
                                                                                                                                    medal
                                                                                                                                ]
                                                                                                                            }
                                                                                                                        </span>
                                                                                                                    ) : null,
                                                                                                            )}
                                                                                                        </div>
                                                                                                    </TableCell>
                                                                                                    <TableCell className="text-right">
                                                                                                        {
                                                                                                            group
                                                                                                                .players
                                                                                                                .length
                                                                                                        }
                                                                                                    </TableCell>
                                                                                                </TableRow>
                                                                                                {expanded ? (
                                                                                                    <TableRow>
                                                                                                        <TableCell
                                                                                                            colSpan={
                                                                                                                7
                                                                                                            }
                                                                                                            className="bg-muted/20 p-0"
                                                                                                        >
                                                                                                            <Table className="text-xs [&_td]:px-2 [&_td]:py-1.5 [&_th]:px-2 [&_th]:py-1.5">
                                                                                                                <TableHeader>
                                                                                                                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                                                                                                                        <TableHead className="pl-8">
                                                                                                                            {t(
                                                                                                                                'S.No.',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                        <TableHead>
                                                                                                                            {t(
                                                                                                                                'Player',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                        <TableHead>
                                                                                                                            {t(
                                                                                                                                'PNO',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                        <TableHead>
                                                                                                                            {t(
                                                                                                                                'Medal',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                        <TableHead>
                                                                                                                            {t(
                                                                                                                                'Position',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                        <TableHead>
                                                                                                                            {t(
                                                                                                                                'Remarks',
                                                                                                                            )}
                                                                                                                        </TableHead>
                                                                                                                    </TableRow>
                                                                                                                </TableHeader>
                                                                                                                <TableBody>
                                                                                                                    {group.players.map(
                                                                                                                        (
                                                                                                                            player,
                                                                                                                            index,
                                                                                                                        ) => {
                                                                                                                            const playerAchievementUrl =
                                                                                                                                memberAchievementUrl(
                                                                                                                                    player,
                                                                                                                                    group,
                                                                                                                                );

                                                                                                                            return (
                                                                                                                                <TableRow
                                                                                                                                    key={`${player.achievement_id}-${player.member.id}`}
                                                                                                                                    className="bg-background/80"
                                                                                                                                >
                                                                                                                                    <TableCell className="pl-8 text-muted-foreground">
                                                                                                                                        {index +
                                                                                                                                            1}
                                                                                                                                    </TableCell>
                                                                                                                                    <TableCell>
                                                                                                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                                                                                                            <a
                                                                                                                                                href={
                                                                                                                                                    playerAchievementUrl
                                                                                                                                                }
                                                                                                                                                target="_blank"
                                                                                                                                                rel="noreferrer"
                                                                                                                                                className="font-medium text-primary underline-offset-4 hover:underline"
                                                                                                                                                title={t(
                                                                                                                                                    'Open member achievement in a new tab',
                                                                                                                                                )}
                                                                                                                                            >
                                                                                                                                                {
                                                                                                                                                    player
                                                                                                                                                        .member
                                                                                                                                                        .full_name
                                                                                                                                                }
                                                                                                                                            </a>
                                                                                                                                            {player
                                                                                                                                                .member
                                                                                                                                                .is_coach &&
                                                                                                                                                (player
                                                                                                                                                    .member
                                                                                                                                                    .coach_id ? (
                                                                                                                                                    <a
                                                                                                                                                        href={coachOverview.url(
                                                                                                                                                            player
                                                                                                                                                                .member
                                                                                                                                                                .coach_id,
                                                                                                                                                        )}
                                                                                                                                                        target="_blank"
                                                                                                                                                        rel="noreferrer"
                                                                                                                                                        title={t(
                                                                                                                                                            'Open coach profile in a new tab',
                                                                                                                                                        )}
                                                                                                                                                        className="inline-flex focus:outline-none"
                                                                                                                                                    >
                                                                                                                                                        <Badge
                                                                                                                                                            variant="outline"
                                                                                                                                                            className="cursor-pointer border-amber-300 bg-amber-50 text-[10px] font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/50"
                                                                                                                                                        >
                                                                                                                                                            <GraduationCap className="mr-1 inline h-3 w-3" />
                                                                                                                                                            {t(
                                                                                                                                                                'Coach',
                                                                                                                                                            )}
                                                                                                                                                        </Badge>
                                                                                                                                                    </a>
                                                                                                                                                ) : (
                                                                                                                                                    <Badge
                                                                                                                                                        variant="outline"
                                                                                                                                                        className="border-amber-300 bg-amber-50 text-[10px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                                                                                                                                                    >
                                                                                                                                                        <GraduationCap className="mr-1 inline h-3 w-3" />
                                                                                                                                                        {t(
                                                                                                                                                            'Coach',
                                                                                                                                                        )}
                                                                                                                                                    </Badge>
                                                                                                                                                ))}
                                                                                                                                        </div>
                                                                                                                                    </TableCell>
                                                                                                                                    <TableCell>
                                                                                                                                        {player
                                                                                                                                            .member
                                                                                                                                            .pno ? (
                                                                                                                                            <a
                                                                                                                                                href={
                                                                                                                                                    playerAchievementUrl
                                                                                                                                                }
                                                                                                                                                target="_blank"
                                                                                                                                                rel="noreferrer"
                                                                                                                                                className="text-primary underline-offset-4 hover:underline"
                                                                                                                                                title={t(
                                                                                                                                                    'Open member achievement in a new tab',
                                                                                                                                                )}
                                                                                                                                            >
                                                                                                                                                {
                                                                                                                                                    player
                                                                                                                                                        .member
                                                                                                                                                        .pno
                                                                                                                                                }
                                                                                                                                            </a>
                                                                                                                                        ) : (
                                                                                                                                            <span className="text-muted-foreground">
                                                                                                                                                —
                                                                                                                                            </span>
                                                                                                                                        )}
                                                                                                                                    </TableCell>
                                                                                                                                    <TableCell>
                                                                                                                                        <span
                                                                                                                                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${medalBadgeClass(player.medal_type)}`}
                                                                                                                                        >
                                                                                                                                            {t(
                                                                                                                                                player.medal_type,
                                                                                                                                            )}
                                                                                                                                        </span>
                                                                                                                                    </TableCell>
                                                                                                                                    <TableCell>
                                                                                                                                        #
                                                                                                                                        {player.position ??
                                                                                                                                            player.participation_position ??
                                                                                                                                            '—'}
                                                                                                                                    </TableCell>
                                                                                                                                    <TableCell className="max-w-xs text-muted-foreground">
                                                                                                                                        <span className="line-clamp-2">
                                                                                                                                            {player.remarks ??
                                                                                                                                                '—'}
                                                                                                                                        </span>
                                                                                                                                    </TableCell>
                                                                                                                                </TableRow>
                                                                                                                            );
                                                                                                                        },
                                                                                                                    )}
                                                                                                                </TableBody>
                                                                                                            </Table>
                                                                                                        </TableCell>
                                                                                                    </TableRow>
                                                                                                ) : null}
                                                                                            </Fragment>
                                                                                        );
                                                                                    },
                                                                                )}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ) : null}
                                                        </Fragment>
                                                    );
                                                },
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            )}

                            <CoachPlayingAchievementsSection
                                coach={coach}
                                data={playingAchievements}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent value="special-achievements">
                        <Deferred
                            data="specialAchievements"
                            fallback={
                                <div className="space-y-2">
                                    {[1, 2, 3].map((n) => (
                                        <Skeleton
                                            key={n}
                                            className="h-12 w-full"
                                        />
                                    ))}
                                </div>
                            }
                        >
                            <CoachSpecialAchievementsTab
                                coach={coach}
                                data={specialAchievements}
                            />
                        </Deferred>
                    </TabsContent>

                    <TabsContent value="promotions">
                        <CoachPromotionsTab
                            coach={coach}
                            ranks={ranks ?? []}
                            promotions={coach.promotions ?? []}
                            rewardEvidenceOptions={rewardEvidenceOptions ?? []}
                        />
                    </TabsContent>

                    <TabsContent value="media">
                        <EmptyCoachTab
                            title={t('Media')}
                            message={t('No media files recorded yet.')}
                        />
                    </TabsContent>

                    <TabsContent value="changelog">
                        <Deferred
                            data="auditLog"
                            fallback={
                                <div className="space-y-2">
                                    {[1, 2, 3].map((n) => (
                                        <div
                                            key={n}
                                            className="h-14 w-full animate-pulse rounded bg-muted"
                                        />
                                    ))}
                                </div>
                            }
                        >
                            <ChangeLog
                                entries={auditLog}
                                primaryEntity="Coach"
                                storageKey="coach-changelog-view"
                            />
                        </Deferred>
                    </TabsContent>

                    <TabsContent value="status">
                        <div className="space-y-4 rounded-xl border bg-card p-6">
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="text-sm font-medium">
                                    {t('Status history')}
                                </h3>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setStatusOpen(true)}
                                >
                                    {t('Change status')}
                                </Button>
                            </div>
                            <Deferred
                                data="statusHistory"
                                fallback={
                                    <div className="space-y-2">
                                        {[1, 2, 3].map((n) => (
                                            <div
                                                key={n}
                                                className="h-10 w-full animate-pulse rounded bg-muted"
                                            />
                                        ))}
                                    </div>
                                }
                            >
                                <div className="divide-y">
                                    {statusRows.length === 0 ? (
                                        <p className="py-4 text-sm text-muted-foreground">
                                            {t('No status records.')}
                                        </p>
                                    ) : (
                                        statusRows.map((row) => (
                                            <div
                                                key={row.id}
                                                className="flex items-center justify-between gap-3 py-3 text-sm"
                                            >
                                                <div className="space-y-0.5">
                                                    <Badge
                                                        variant={
                                                            BASE_STATUS_STYLES[
                                                                row.status
                                                            ] ?? 'outline'
                                                        }
                                                    >
                                                        {t(row.status)}
                                                    </Badge>
                                                    {row.reason ? (
                                                        <p className="text-xs text-muted-foreground">
                                                            {row.reason}
                                                        </p>
                                                    ) : null}
                                                </div>
                                                <div className="text-right text-xs text-muted-foreground">
                                                    <p>
                                                        {formatDate(
                                                            row.effective_on,
                                                            '—',
                                                        )}
                                                    </p>
                                                    {row.recorded_by_name ? (
                                                        <p>
                                                            {
                                                                row.recorded_by_name
                                                            }
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </Deferred>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <Dialog
                open={certificationDialogOpen}
                onOpenChange={(open) => {
                    setCertificationDialogOpen(open);

                    if (!open) {
                        resetCertificationForm();
                    }
                }}
            >
                <DialogContent className="overflow-x-hidden sm:max-w-2xl">
                    <form
                        onSubmit={submitCertification}
                        className="w-full min-w-0"
                    >
                        <DialogHeader>
                            <DialogTitle>
                                {editingCertification
                                    ? t('Edit certification')
                                    : t('Add certification')}
                            </DialogTitle>
                            <DialogDescription>
                                {t(
                                    'Save one certification without changing the full coach profile.',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="certification_name">
                                    {t('Name')}{' '}
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="certification_name"
                                    value={certificationForm.data.name}
                                    onChange={(event) =>
                                        certificationForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={certificationForm.errors.name}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="certification_type">
                                    {t('Type')}
                                </Label>
                                <Input
                                    id="certification_type"
                                    value={
                                        certificationForm.data.certificate_type
                                    }
                                    onChange={(event) =>
                                        certificationForm.setData(
                                            'certificate_type',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={
                                        certificationForm.errors
                                            .certificate_type
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="certification_issuer">
                                    {t('Issuer')}
                                </Label>
                                <Input
                                    id="certification_issuer"
                                    value={certificationForm.data.issuer}
                                    onChange={(event) =>
                                        certificationForm.setData(
                                            'issuer',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={certificationForm.errors.issuer}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="certification_issued_at">
                                    {t('Issued')}
                                </Label>
                                <DatePicker
                                    id="certification_issued_at"
                                    value={certificationForm.data.issued_at}
                                    onChange={(value) =>
                                        certificationForm.setData(
                                            'issued_at',
                                            value,
                                        )
                                    }
                                />
                                <InputError
                                    message={certificationForm.errors.issued_at}
                                />
                            </div>
                            <div className="grid gap-2 sm:col-span-2">
                                <Label>{t('Attachment')}</Label>
                                <label className="relative flex min-w-0 cursor-pointer items-start gap-3 overflow-hidden rounded-lg border border-dashed bg-muted/30 p-3 transition-colors hover:bg-muted/50">
                                    <span className="mt-0.5 rounded-md bg-background p-2 text-muted-foreground shadow-sm">
                                        <Upload className="size-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-sm font-medium break-words">
                                            {certificationForm.data.attachment
                                                ?.name ??
                                                t('Upload attachment')}
                                        </span>
                                        <span className="mt-1 block text-xs break-words text-muted-foreground">
                                            {t(
                                                'PDF, JPG, PNG, or WEBP. Stored privately and available only to authorized users.',
                                            )}
                                        </span>
                                        {editingCertification?.attachment ? (
                                            <span className="mt-1 block text-xs break-words text-muted-foreground">
                                                {t(
                                                    'Current file: :name — choose a file to replace',
                                                ).replace(
                                                    ':name',
                                                    editingCertification
                                                        .attachment
                                                        .original_name ??
                                                        t('Document'),
                                                )}
                                            </span>
                                        ) : null}
                                    </span>
                                    <input
                                        key={
                                            certificationDialogOpen
                                                ? (editingCertification?.id ??
                                                  'new')
                                                : 'closed'
                                        }
                                        className="sr-only"
                                        type="file"
                                        accept="application/pdf,image/jpeg,image/png,image/webp"
                                        onChange={(event) =>
                                            certificationForm.setData(
                                                'attachment',
                                                event.target.files?.[0] ?? null,
                                            )
                                        }
                                    />
                                </label>
                                <InputError
                                    message={
                                        certificationForm.errors.attachment
                                    }
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                    setCertificationDialogOpen(false)
                                }
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={certificationForm.processing}
                            >
                                {editingCertification
                                    ? t('Update certification')
                                    : t('Save certification')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={sportDialogOpen}
                onOpenChange={(open) => {
                    setSportDialogOpen(open);

                    if (!open) {
                        resetSportForm();
                    }
                }}
            >
                <DialogContent className="sm:max-w-2xl">
                    <form onSubmit={submitSport}>
                        <DialogHeader>
                            <DialogTitle>
                                {editingSport
                                    ? t('Edit sport')
                                    : t('Add sport')}
                            </DialogTitle>
                            <DialogDescription>
                                {t(
                                    'Save one sport specialization without changing the full coach profile.',
                                )}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 lg:grid-cols-2">
                            <div className="grid gap-2">
                                <Label>{t('Sport')}</Label>
                                <Combobox
                                    value={sportForm.data.sport_id}
                                    onValueChange={(value) =>
                                        sportForm.setData('sport_id', value)
                                    }
                                    items={sportItems}
                                    placeholder={t('Select sport')}
                                    searchPlaceholder={t('Search sports…')}
                                />
                                {sportForm.errors.sport_id ? (
                                    <p className="text-sm text-destructive">
                                        {sportForm.errors.sport_id}
                                    </p>
                                ) : null}
                            </div>
                            <div className="grid gap-2">
                                <Label>{t('Tier / level')}</Label>
                                <Combobox
                                    value={sportForm.data.level_master_id}
                                    onValueChange={(value) => {
                                        const selected = tierItems.find(
                                            (tier) => tier.value === value,
                                        );

                                        sportForm.setData({
                                            ...sportForm.data,
                                            level_master_id: value,
                                            level: selected?.label ?? '',
                                        });
                                    }}
                                    items={tierItems}
                                    placeholder={t('Select tier / level')}
                                    searchPlaceholder={t('Search tiers…')}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label>{t('Sport event / discipline')}</Label>
                                <Input
                                    value={sportForm.data.sport_event}
                                    onChange={(event) =>
                                        sportForm.setData(
                                            'sport_event',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={t(
                                        'e.g. 100m, freestyle, kata',
                                    )}
                                />
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label>{t('From')}</Label>
                                    <DatePicker
                                        value={sportForm.data.effective_from}
                                        onChange={(value) =>
                                            sportForm.setData(
                                                'effective_from',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label>{t('To')}</Label>
                                    <DatePicker
                                        value={sportForm.data.effective_to}
                                        onChange={(value) =>
                                            sportForm.setData(
                                                'effective_to',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <Label>{t('Notes')}</Label>
                                <Input
                                    value={sportForm.data.notes}
                                    onChange={(event) =>
                                        sportForm.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div className="flex items-center gap-3 pt-6">
                                <Checkbox
                                    checked={sportForm.data.is_primary}
                                    onCheckedChange={(checked) =>
                                        sportForm.setData(
                                            'is_primary',
                                            !!checked,
                                        )
                                    }
                                />
                                <span className="text-sm text-muted-foreground">
                                    {t('Mark as primary')}
                                </span>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSportDialogOpen(false)}
                            >
                                {t('Cancel')}
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    sportForm.processing ||
                                    sportForm.data.sport_id === ''
                                }
                            >
                                {t('Save sport')}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <RemoveMemberSportDialog
                open={removingSport !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setRemovingSport(null);
                    }
                }}
                sportName={removingSport?.name ?? ''}
                connectedTeams={removingConnectedTeams}
                entityType="coach"
                onConfirm={() => {
                    if (
                        removingSport?.coach_sport_id !== null &&
                        removingSport?.coach_sport_id !== undefined
                    ) {
                        removeSport(removingSport.coach_sport_id);
                    }

                    setRemovingSport(null);
                }}
            />

            <ExportDialog
                open={exportOpen}
                onOpenChange={setExportOpen}
                selectedColumns={selectedColumns}
                setSelectedColumns={setSelectedColumns}
                onPrint={handlePrint}
                onDownload={() => (window.location.href = buildExportUrl())}
                exportMode={exportMode}
                t={t}
            />

            <ConfirmationDialog
                open={generateAthleteProfileOpen}
                onOpenChange={setGenerateAthleteProfileOpen}
                variant="info"
                icon={
                    <UserRound className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                }
                title={t('Generate Athlete Profile')}
                description={t(
                    'Generate an athlete (player) profile for this coach? This will create a linked athlete profile with matching personal details and PNO, enabling them to compete in tournaments.',
                )}
                confirmLabel={t('Generate Profile')}
                processing={generatingAthleteProfile}
                onConfirm={() => {
                    setGeneratingAthleteProfile(true);
                    router.post(
                        generateAthleteProfile.url(coach),
                        {},
                        {
                            preserveScroll: true,
                            onFinish: () => {
                                setGeneratingAthleteProfile(false);
                                setGenerateAthleteProfileOpen(false);
                            },
                        },
                    );
                }}
            />

            <ConfirmationDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                variant="destructive"
                title={t('Delete coach')}
                description={t(
                    'Are you sure you want to delete this coach? This action cannot be undone.',
                )}
                confirmLabel={t('Delete')}
                processing={isDeletingCoach}
                onConfirm={handleDelete}
            />

            <ConfirmationDialog
                open={removePhotoOpen}
                onOpenChange={setRemovePhotoOpen}
                variant="destructive"
                title={t('Remove photo')}
                description={t(
                    "Are you sure you want to remove this coach's photo?",
                )}
                confirmLabel={t('Remove')}
                onConfirm={handleRemovePhoto}
            />

            {coach.photo_path && (
                <ProfilePhotoLightbox
                    src={`/storage/${coach.photo_path}`}
                    alt={coach.full_name}
                    open={photoLightboxOpen}
                    onClose={() => setPhotoLightboxOpen(false)}
                />
            )}

            <ConfirmationDialog
                open={removingCertification !== null}
                onOpenChange={(o) => {
                    if (!o) {
                        setRemovingCertification(null);
                    }
                }}
                variant="destructive"
                title={t('Remove certification')}
                description={t(
                    'Are you sure you want to remove this certification? This action cannot be undone.',
                )}
                confirmLabel={t('Remove')}
                onConfirm={() => {
                    if (removingCertification !== null) {
                        removeCertification(removingCertification);
                        setRemovingCertification(null);
                    }
                }}
            />

            <CoachStatusDialog
                coach={coach}
                open={statusOpen}
                onOpenChange={setStatusOpen}
                t={t}
            />
        </>
    );
}

function EmptyCoachTab({ title, message }: { title: string; message: string }) {
    return (
        <div className="rounded-xl border bg-card p-6">
            <h3 className="text-sm font-medium">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        </div>
    );
}

function CoachStatusDialog({
    coach,
    open,
    onOpenChange,
    t,
}: {
    coach: Coach;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    t: (key: string) => string;
}) {
    const today = new Date().toISOString().slice(0, 10);
    const [status, setStatus] = useState(coach.coach_status ?? 'ACTIVE');
    const [effectiveOn, setEffectiveOn] = useState(today);
    const [reason, setReason] = useState('');

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.post(
            storeCoachStatus.url(coach),
            {
                status,
                effective_on: effectiveOn,
                reason,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReason('');
                    onOpenChange(false);
                },
            },
        );
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit}>
                    <DialogHeader>
                        <DialogTitle>{t('Change status')}</DialogTitle>
                        <DialogDescription>
                            {t('Record this change in coach status history.')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-1.5">
                            <Label>{t('Status')}</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COACH_STATUSES.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {t(option)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="coach-status-effective-on">
                                {t('Effective date')}
                            </Label>
                            <Input
                                id="coach-status-effective-on"
                                type="date"
                                value={effectiveOn}
                                onChange={(event) =>
                                    setEffectiveOn(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-1.5">
                            <Label htmlFor="coach-status-reason">
                                {t('Reason')}
                            </Label>
                            <Input
                                id="coach-status-reason"
                                value={reason}
                                onChange={(event) =>
                                    setReason(event.target.value)
                                }
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" disabled={!effectiveOn}>
                            {t('Save status')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function ExportDialog({
    open,
    onOpenChange,
    selectedColumns,
    setSelectedColumns,
    onPrint,
    onDownload,
    exportMode,
    t,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedColumns: string[];
    setSelectedColumns: Dispatch<SetStateAction<string[]>>;
    onPrint: () => void;
    onDownload: () => void;
    exportMode: 'print' | 'download';
    t: (key: string) => string;
}) {
    const isPrintPrimary = exportMode === 'print';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t('Export coach')}</DialogTitle>
                    <DialogDescription>
                        {t(
                            'Choose columns, then print or download the current view.',
                        )}
                    </DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                    <p className="mb-3 text-sm font-medium">
                        {t('Select columns to export')}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {ALL_COLUMNS.map((col) => (
                            <div
                                key={col.key}
                                className="flex items-center gap-2"
                            >
                                <Checkbox
                                    id={`coach-${col.key}`}
                                    checked={selectedColumns.includes(col.key)}
                                    onCheckedChange={(checked) =>
                                        setSelectedColumns((previous) =>
                                            checked
                                                ? previous.includes(col.key)
                                                    ? previous
                                                    : [...previous, col.key]
                                                : previous.filter(
                                                      (k) => k !== col.key,
                                                  ),
                                        )
                                    }
                                />
                                <Label htmlFor={`coach-${col.key}`}>
                                    {t(col.label)}
                                </Label>
                            </div>
                        ))}
                    </div>
                </div>
                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        {t('Cancel')}
                    </Button>
                    <Button
                        variant="outline"
                        disabled={selectedColumns.length === 0}
                        onClick={() => {
                            onPrint();
                            onOpenChange(false);
                        }}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {isPrintPrimary ? t('Print') : t('Print preview')}
                    </Button>
                    <Button
                        disabled={selectedColumns.length === 0}
                        onClick={() => {
                            onDownload();
                            onOpenChange(false);
                        }}
                    >
                        <Download className="mr-1.5 h-4 w-4" />
                        {t('Download Excel')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
