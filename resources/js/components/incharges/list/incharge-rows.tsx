import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Edit, Eye } from 'lucide-react';
import type { ReactNode } from 'react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { useTableColumns } from '@/components/data-table/table-columns';
import {
    ListingCell,
    SerialCell,
} from '@/components/data-table/table-primitives';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { genderLabel } from '@/lib/gender';
import { rankLabel } from '@/lib/ranks';
import type { RankOption } from '@/lib/ranks';
import { statusLabel } from '@/lib/service-status';
import { cn } from '@/lib/utils';
import { InchargePhoto } from './incharge-photo';
import { TEAM_COLUMN_IDS } from './table-columns';
import type { DetailColumnId } from './table-columns';
import type { ListedIncharge, ListedTeamAssignment } from './types';

/**
 * One table row per current team. The prabhari's own cells and actions span all
 * of those rows, so every column stays aligned with the header.
 */
export function InchargeRows({
    incharge,
    serialNumber,
    ranks,
}: {
    incharge: ListedIncharge;
    serialNumber: number;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { shownIds } = useTableColumns();
    const teamColumnCount = TEAM_COLUMN_IDS.filter((id) =>
        shownIds.includes(id),
    ).length;
    const assignments = incharge.current_team_assignments ?? [];
    const rowSpan = Math.max(assignments.length, 1);
    const identityCells = (
        <IdentityCells
            incharge={incharge}
            serialNumber={serialNumber}
            ranks={ranks}
            rowSpan={rowSpan}
        />
    );
    const actionsCell = (
        <ActionsCell inchargeId={incharge.id} rowSpan={rowSpan} />
    );

    if (assignments.length === 0) {
        return (
            <TableRow>
                {identityCells}
                <ListingCell
                    colSpan={teamColumnCount}
                    className="text-muted-foreground"
                >
                    {t('Not assigned')}
                </ListingCell>
                {actionsCell}
            </TableRow>
        );
    }

    return assignments.map((assignment, index) => (
        <TableRow key={index}>
            {index === 0 && identityCells}
            <TeamCells assignment={assignment} position={index + 1} />
            {index === 0 && actionsCell}
        </TableRow>
    ));
}

/** In the order of the columns, as the cells follow the headings. */
function detailValues(
    incharge: ListedIncharge,
    ranks: RankOption[],
    t: (key: string) => string,
): Record<DetailColumnId, string | null> {
    return {
        full_name_en: incharge.full_name_en,
        mobile: incharge.mobile,
        email: incharge.email,
        father_name: incharge.father_name,
        dob: formatDate(incharge.date_of_birth),
        blood_group: incharge.blood_group,
        gender: genderLabel(incharge.gender, t),
        home_district: incharge.resolved_home_district,
        address: incharge.address,
        joining_date: formatDate(incharge.joining_date),
        initial_rank: rankLabel(incharge.initial_rank, ranks),
        promotion_date: formatDate(incharge.promotion_date),
        status: statusLabel(incharge.status, t),
        posting: incharge.unit?.name ?? incharge.district?.name ?? null,
    };
}

function IdentityCells({
    incharge,
    serialNumber,
    ranks,
    rowSpan,
}: {
    incharge: ListedIncharge;
    serialNumber: number;
    ranks: RankOption[];
    rowSpan: number;
}) {
    const { t } = useTranslation();

    return (
        <>
            <ListingCell
                column="sno"
                rowSpan={rowSpan}
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serialNumber}
            </ListingCell>
            <ListingCell column="photo" rowSpan={rowSpan}>
                <div className="flex justify-center">
                    <InchargePhoto incharge={incharge} />
                </div>
            </ListingCell>
            <ListingCell column="name" rowSpan={rowSpan}>
                <ProfileLink inchargeId={incharge.id} className="font-medium">
                    {incharge.full_name}
                </ProfileLink>
            </ListingCell>
            <ListingCell column="pno" rowSpan={rowSpan}>
                <ProfileLink inchargeId={incharge.id}>
                    {incharge.pno}
                </ProfileLink>
            </ListingCell>
            <ListingCell column="rank" rowSpan={rowSpan}>
                {rankLabel(incharge.rank, ranks)}
            </ListingCell>
            {Object.entries(detailValues(incharge, ranks, t)).map(
                ([column, value]) => (
                    <ListingCell key={column} column={column} rowSpan={rowSpan}>
                        {value || '-'}
                    </ListingCell>
                ),
            )}
        </>
    );
}

/** Opens the profile in a new tab, so the filtered list stays open. */
function ProfileLink({
    inchargeId,
    className,
    children,
}: {
    inchargeId: number;
    className?: string;
    children: ReactNode;
}) {
    return (
        <a
            href={InchargeController.show.url(inchargeId)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('text-primary hover:underline', className)}
        >
            {children}
        </a>
    );
}

function TeamCells({
    assignment: { team, assigned_at: assignedAt },
    position,
}: {
    assignment: ListedTeamAssignment;
    position: number;
}) {
    const { t } = useTranslation();

    return (
        <>
            <SerialCell column="team_sno" number={position} />
            <ListingCell column="team">{team?.name}</ListingCell>
            <ListingCell column="sport">{team?.sport?.name ?? '-'}</ListingCell>
            <ListingCell column="session">{team?.session?.name}</ListingCell>
            <ListingCell column="location">{team?.location_label}</ListingCell>
            <ListingCell column="assigned_at">
                {formatDate(assignedAt) || t('Not assigned')}
            </ListingCell>
        </>
    );
}

function ActionsCell({
    inchargeId,
    rowSpan,
}: {
    inchargeId: number;
    rowSpan: number;
}) {
    const { t } = useTranslation();

    return (
        <ListingCell column="actions" rowSpan={rowSpan}>
            <div className="flex items-center justify-end gap-0.5">
                <IconLink
                    href={InchargeController.show.url(inchargeId)}
                    label={t('View team prabhari')}
                    icon={Eye}
                />
                <IconLink
                    href={InchargeController.edit.url(inchargeId)}
                    label={t('Edit team prabhari')}
                    icon={Edit}
                />
            </div>
        </ListingCell>
    );
}

function IconLink({
    href,
    label,
    icon: Icon,
}: {
    href: string;
    label: string;
    icon: LucideIcon;
}) {
    return (
        <Button
            asChild
            size="icon"
            variant="ghost"
            title={label}
            aria-label={label}
        >
            <Link href={href}>
                <Icon className="h-4 w-4" />
            </Link>
        </Button>
    );
}
