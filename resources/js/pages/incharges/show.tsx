import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Edit, Printer, Upload } from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import {
    changelog as inchargeChangelog,
    achievements as inchargeAchievements,
    specialAchievements as inchargeSpecialAchievements,
    teams as inchargeTeams,
} from '@/actions/App/Http/Controllers/InchargeProfileTabController';
import Heading from '@/components/heading';
import { InchargeAchievementsTab } from '@/components/incharges/show/achievements/achievements-tab';
import type { InchargeAchievementsData } from '@/components/incharges/show/achievements/types';
import { InchargeSpecialAchievementsTab } from '@/components/incharges/show/special-achievements-tab';
import { ChangeLog } from '@/components/shared/change-log';
import type { AuditEntry } from '@/components/shared/change-log';
import type { SpecialAchievementsData } from '@/components/shared/special-achievements/types';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { formatDate } from '@/lib/dates';
import type { RankOption } from '@/lib/ranks';
import { rankLabel } from '@/lib/ranks';

type Incharge = {
    id: number;
    full_name: string;
    pno: string;
    rank: string | null;
    mobile: string | null;
    email: string | null;
    is_active: boolean;
    remarks: string | null;
    photo_path: string | null;
};

type Assignment = {
    id: number;
    assigned_at: string | null;
    removed_at: string | null;
    assignment_reason: string | null;
    removal_reason: string | null;
    remarks: string | null;
    is_current: boolean;
    team: {
        id: number;
        name: string;
        location_type: 'unit' | 'district' | null;
        location_label: string | null;
        session: { id: number; name: string } | null;
        district: { id: number; name: string } | null;
        unit: { id: number; name: string } | null;
    } | null;
    session?: { id: number; name: string } | null;
    full_name: string;
    pno: string;
    rank: string | null;
    mobile: string | null;
    email: string | null;
    assigned_by: { id: number; name: string } | null;
    removed_by: { id: number; name: string } | null;
};

type ConfirmationDialogState = {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
};

function displayValue(value: string | number | null | undefined): string {
    return value === null || value === undefined || value === ''
        ? '—'
        : String(value);
}

function detail(label: string, value: ReactNode) {
    return (
        <div className="grid gap-1">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="text-sm font-medium text-foreground">{value}</dd>
        </div>
    );
}

export default function InchargesShow({
    incharge,
    activeTab,
    summary,
    achievements,
    assignments,
    auditLog,
    auditLogEndpoint,
    specialAchievements,
    achievement_levels = [],
    sports = [],
    ranks = [],
}: {
    incharge: Incharge;
    activeTab:
        | 'overview'
        | 'profile'
        | 'teams'
        | 'achievements'
        | 'special-achievements'
        | 'changelog';
    summary?: { current_teams_count: number };
    achievements?: InchargeAchievementsData;
    assignments?: Assignment[];
    auditLog?: AuditEntry[];
    auditLogEndpoint?: string;
    specialAchievements?: SpecialAchievementsData;
    achievement_levels?: string[];
    sports?: { id: number; name: string; category?: string | null }[];
    ranks?: RankOption[];
}) {
    const { t } = useTranslation();
    const normalizedActiveTab =
        activeTab === 'profile' ? 'overview' : activeTab;
    const [confirmation, setConfirmation] = useState<ConfirmationDialogState>({
        open: false,
        title: '',
        description: '',
        confirmLabel: '',
        onConfirm: () => {},
    });
    function handleInchargePhotoChange(
        event: ChangeEvent<HTMLInputElement>,
    ): void {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const formData = new FormData();
        formData.append('photo', file);

        if (incharge.photo_path) {
            setConfirmation({
                open: true,
                title: t('Update photo'),
                description: t(
                    'Do you want to replace the current incharge photo?',
                ),
                confirmLabel: t('Update'),
                onConfirm: () =>
                    router.post(`/incharges/${incharge.id}/photo`, formData, {
                        preserveScroll: true,
                    }),
            });
        } else {
            router.post(`/incharges/${incharge.id}/photo`, formData, {
                preserveScroll: true,
            });
        }

        event.target.value = '';
    }

    const tabs = [
        {
            value: 'overview',
            label: t('Overview'),
            href: InchargeController.show.url(incharge.id),
        },
        {
            value: 'achievements',
            label: t('Achievements'),
            href: inchargeAchievements.url(incharge.id),
        },
        {
            value: 'teams',
            label: t('Teams'),
            href: inchargeTeams.url(incharge.id),
        },
        {
            value: 'special-achievements',
            label: t('Special achievements'),
            href: inchargeSpecialAchievements.url(incharge.id),
        },
        {
            value: 'changelog',
            label: t('Changelog'),
            href: inchargeChangelog.url(incharge.id),
        },
    ] as const;

    return (
        <>
            <Head title={incharge.full_name} />
            <AlertDialog
                open={confirmation.open}
                onOpenChange={(open) =>
                    setConfirmation((state) => ({ ...state, open }))
                }
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {confirmation.title}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmation.description}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            onClick={() =>
                                setConfirmation((state) => ({
                                    ...state,
                                    open: false,
                                }))
                            }
                        >
                            {t('Cancel')}
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive text-white hover:bg-destructive/90"
                            onClick={() => {
                                confirmation.onConfirm();
                                setConfirmation((state) => ({
                                    ...state,
                                    open: false,
                                }));
                            }}
                        >
                            {confirmation.confirmLabel}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Heading
                        title={incharge.full_name}
                        description={`${t('PNO')}: ${incharge.pno}`}
                    />
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href={InchargeController.index.url()}>
                                <ArrowLeft className="size-4" />
                                {t('Back')}
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link
                                href={InchargeController.edit.url(incharge.id)}
                            >
                                <Edit className="size-4" />
                                {t('Edit team prabhari')}
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link href={`/incharges/${incharge.id}/preview`}>
                                <Printer className="size-4" />
                                {t('Print preview')}
                            </Link>
                        </Button>
                    </div>
                </div>

                <Tabs value={normalizedActiveTab}>
                    <TabsList>
                        {tabs.map((tab) => (
                            <TabsTrigger
                                key={tab.value}
                                value={tab.value}
                                asChild
                            >
                                <Link href={tab.href} prefetch>
                                    {tab.label}
                                </Link>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    <TabsContent value="overview" className="mt-4">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            <div className="space-y-6 lg:col-span-2">
                                <div className="rounded-xl border bg-card p-6">
                                    <section className="space-y-3">
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {t('Identity')}
                                        </h3>
                                        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                                            {detail(
                                                t('Full name'),
                                                incharge.full_name,
                                            )}
                                            {detail(
                                                t('PNO'),
                                                <span className="font-mono">
                                                    {incharge.pno}
                                                </span>,
                                            )}
                                            {detail(
                                                t('Rank'),
                                                rankLabel(incharge.rank, ranks),
                                            )}
                                            {detail(
                                                t('Mobile'),
                                                incharge.mobile,
                                            )}
                                            {detail(t('Email'), incharge.email)}
                                        </dl>
                                    </section>
                                </div>

                                <div className="rounded-xl border bg-card p-6">
                                    <section className="space-y-3">
                                        <h3 className="text-sm font-semibold text-foreground">
                                            {t('Service status')}
                                        </h3>
                                        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
                                            {detail(
                                                t('Status'),
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        incharge.is_active
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                            : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/50 dark:text-amber-300'
                                                    }
                                                >
                                                    {incharge.is_active
                                                        ? t('Active')
                                                        : t('Inactive')}
                                                </Badge>,
                                            )}
                                            {detail(
                                                t('Current teams'),
                                                summary?.current_teams_count ??
                                                    0,
                                            )}
                                        </dl>
                                    </section>
                                </div>

                                {incharge.remarks && (
                                    <div className="rounded-xl border bg-card p-6">
                                        <section className="space-y-3">
                                            <h3 className="text-sm font-semibold text-foreground">
                                                {t('Remarks')}
                                            </h3>
                                            <p className="text-sm text-foreground">
                                                {incharge.remarks}
                                            </p>
                                        </section>
                                    </div>
                                )}
                            </div>

                            <div className="lg:col-span-1">
                                <div className="flex flex-col items-center rounded-xl border bg-card p-6">
                                    {incharge.photo_path ? (
                                        <>
                                            <div className="relative size-40 overflow-hidden rounded-xl border bg-muted">
                                                <img
                                                    src={`/storage/${incharge.photo_path}`}
                                                    alt={incharge.full_name}
                                                    className="size-full object-cover"
                                                />
                                                <button
                                                    className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-medium text-white opacity-0 transition-opacity hover:opacity-100"
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmation({
                                                            open: true,
                                                            title: t(
                                                                'Delete photo',
                                                            ),
                                                            description: t(
                                                                'Do you want to remove the incharge photo?',
                                                            ),
                                                            confirmLabel:
                                                                t('Delete'),
                                                            onConfirm: () =>
                                                                router.delete(
                                                                    `/incharges/${incharge.id}/photo`,
                                                                    {
                                                                        preserveScroll: true,
                                                                    },
                                                                ),
                                                        })
                                                    }
                                                >
                                                    {t('Remove photo')}
                                                </button>
                                            </div>
                                            <label className="mt-3 inline-flex cursor-pointer items-center rounded-md border bg-background px-2 py-1 text-xs font-medium">
                                                <Upload className="mr-1 h-3 w-3" />
                                                {t('Update photo')}
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    className="sr-only"
                                                    onChange={
                                                        handleInchargePhotoChange
                                                    }
                                                />
                                            </label>
                                        </>
                                    ) : (
                                        <>
                                            <label className="flex size-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-muted transition-colors hover:bg-muted/80">
                                                <span className="px-2 text-center text-xs text-muted-foreground">
                                                    {t('Upload photo')}
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,image/webp"
                                                    className="sr-only"
                                                    onChange={
                                                        handleInchargePhotoChange
                                                    }
                                                />
                                            </label>
                                            <span className="mt-3 text-xs text-muted-foreground">
                                                {t('No photo uploaded')}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="achievements" className="mt-4">
                        <InchargeAchievementsTab
                            incharge={incharge}
                            data={achievements}
                            options={{ sports, levels: achievement_levels }}
                        />
                    </TabsContent>

                    <TabsContent value="special-achievements" className="mt-4">
                        <InchargeSpecialAchievementsTab
                            incharge={incharge}
                            data={specialAchievements}
                        />
                    </TabsContent>

                    <TabsContent value="teams" className="mt-4">
                        <div className="overflow-hidden rounded-md border bg-card">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-16 text-center">
                                            {t('S.No.')}
                                        </TableHead>
                                        <TableHead>{t('Team')}</TableHead>
                                        <TableHead>{t('Session')}</TableHead>
                                        <TableHead>{t('Location')}</TableHead>
                                        <TableHead>
                                            {t('Assigned on')}
                                        </TableHead>
                                        <TableHead>{t('Status')}</TableHead>
                                        <TableHead>{t('Notes')}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(assignments ?? []).length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={7}
                                                className="h-24 text-center text-muted-foreground"
                                            >
                                                {t(
                                                    'No team assignments recorded yet.',
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        (assignments ?? []).map(
                                            (assignment, index) => (
                                                <TableRow key={assignment.id}>
                                                    <TableCell className="text-center text-xs text-muted-foreground">
                                                        {index + 1}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium">
                                                            {assignment.team
                                                                ?.name ?? ''}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {displayValue(
                                                            assignment.team
                                                                ?.session
                                                                ?.name ??
                                                                assignment
                                                                    .session
                                                                    ?.name ??
                                                                '',
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {displayValue(
                                                            assignment.team
                                                                ?.location_label,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {formatDate(
                                                            assignment.assigned_at,
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                assignment.is_current
                                                                    ? 'default'
                                                                    : 'secondary'
                                                            }
                                                        >
                                                            {assignment.is_current
                                                                ? t('Current')
                                                                : t('Past')}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-xs">
                                                            {displayValue(
                                                                assignment.assignment_reason,
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>

                    <TabsContent value="changelog" className="mt-4">
                        <ChangeLog
                            entries={auditLog}
                            primaryEntity="Incharge"
                            storageKey="incharge-changelog-view"
                            endpoint={auditLogEndpoint}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </>
    );
}

InchargesShow.layout = {
    breadcrumbs: [
        { title: 'Team Prabhari', href: InchargeController.index.url() },
    ],
};
