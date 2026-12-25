import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Edit, Eye } from 'lucide-react';
import type { ReactNode } from 'react';
import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import {
    ListingCell,
    SerialCell,
    stickyLeftBodyCellClass,
    stickyRightBodyCellClass,
} from '@/components/data-table/table-primitives';
import { Button } from '@/components/ui/button';
import { TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';
import { STICKY_LEFT } from './sticky-columns';
import type { ListedIncharge, ListedTeamAssignment } from './types';

/**
 * One table row per current team. The prabhari's own cells and actions span all
 * of those rows, so every column stays aligned with the header.
 */
export function InchargeRows({
    incharge,
    serialNumber,
    rank,
}: {
    incharge: ListedIncharge;
    serialNumber: number;
    rank: string;
}) {
    const { t } = useTranslation();
    const assignments = incharge.current_team_assignments ?? [];
    const rowSpan = Math.max(assignments.length, 1);
    const identityCells = (
        <IdentityCells
            incharge={incharge}
            serialNumber={serialNumber}
            rank={rank}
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
                <ListingCell colSpan={5} className="text-muted-foreground">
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

function IdentityCells({
    incharge,
    serialNumber,
    rank,
    rowSpan,
}: {
    incharge: ListedIncharge;
    serialNumber: number;
    rank: string;
    rowSpan: number;
}) {
    return (
        <>
            <StickyCell
                left={STICKY_LEFT.sno}
                rowSpan={rowSpan}
                className="text-center font-mono text-muted-foreground tabular-nums"
            >
                {serialNumber}
            </StickyCell>
            <StickyCell left={STICKY_LEFT.pno} rowSpan={rowSpan}>
                <ProfileLink inchargeId={incharge.id}>
                    {incharge.pno}
                </ProfileLink>
            </StickyCell>
            <StickyCell left={STICKY_LEFT.rank} rowSpan={rowSpan}>
                {rank}
            </StickyCell>
            <StickyCell left={STICKY_LEFT.name} rowSpan={rowSpan}>
                <ProfileLink inchargeId={incharge.id} className="font-medium">
                    {incharge.full_name}
                </ProfileLink>
            </StickyCell>
        </>
    );
}

function StickyCell({
    left,
    rowSpan,
    className,
    children,
}: {
    left: number;
    rowSpan: number;
    className?: string;
    children: ReactNode;
}) {
    return (
        <ListingCell
            rowSpan={rowSpan}
            style={{ left }}
            className={cn(stickyLeftBodyCellClass, className)}
        >
            {children}
        </ListingCell>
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
            className={cn('hover:underline', className)}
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
            <SerialCell number={position} />
            <ListingCell>{team?.name}</ListingCell>
            <ListingCell>{team?.session?.name}</ListingCell>
            <ListingCell>{team?.location_label}</ListingCell>
            <ListingCell>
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
        <ListingCell rowSpan={rowSpan} className={stickyRightBodyCellClass}>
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
