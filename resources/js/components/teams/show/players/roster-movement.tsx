import { Deferred } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { TeamMemberMovementRow } from '../types';
import { DeletedMemberIcon } from './member-badges';

const ACTION_COLOURS: Record<string, string> = {
    ADDED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    REMOVED: 'border-destructive/30 bg-destructive/10 text-destructive',
};

/** Collapsible history of who joined and left the roster. */
export function RosterMovement({
    movements,
    open,
    onOpenChange,
}: {
    movements: TeamMemberMovementRow[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();

    return (
        <Collapsible
            open={open}
            onOpenChange={onOpenChange}
            className="rounded-2xl border bg-card p-4"
        >
            <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold">
                        {t('Roster movement')}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {t('Session add and remove history')}
                    </p>
                </div>
                <CollapsibleTrigger asChild>
                    <Button type="button" variant="outline" size="sm">
                        {open ? t('Hide history') : t('Show history')}
                        <ChevronDown
                            className={cn(
                                'ml-1.5 h-4 w-4 transition-transform',
                                open && 'rotate-180',
                            )}
                        />
                    </Button>
                </CollapsibleTrigger>
            </div>
            <CollapsibleContent>
                <Deferred data="memberMovements" fallback={<></>}>
                    <MovementTable movements={movements} />
                </Deferred>
            </CollapsibleContent>
        </Collapsible>
    );
}

function MovementTable({ movements }: { movements: TeamMemberMovementRow[] }) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[860px]">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-muted">
                            <SerialHead />
                            <TableHead>{t('Action')}</TableHead>
                            <TableHead>{t('Name')}</TableHead>
                            <TableHead className="hidden sm:table-cell">
                                {t('Role')}
                            </TableHead>
                            <TableHead className="hidden md:table-cell">
                                {t('Effective on')}
                            </TableHead>
                            <TableHead className="hidden md:table-cell">
                                {t('Source')}
                            </TableHead>
                            <TableHead className="hidden lg:table-cell">
                                {t('Reason')}
                            </TableHead>
                            <TableHead className="hidden xl:table-cell">
                                {t('Recorded by')}
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {movements.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="text-center text-muted-foreground"
                                >
                                    {t(
                                        'No roster movement recorded for this session.',
                                    )}
                                </TableCell>
                            </TableRow>
                        ) : (
                            movements.map((movement, index) => (
                                <MovementRow
                                    key={movement.id}
                                    movement={movement}
                                    number={index + 1}
                                />
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}

function MovementRow({
    movement,
    number,
}: {
    movement: TeamMemberMovementRow;
    number: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell>
                <Badge
                    variant="outline"
                    className={cn(
                        'text-[11px] font-semibold tracking-wide uppercase',
                        ACTION_COLOURS[movement.action],
                    )}
                >
                    {t(movement.action)}
                </Badge>
            </TableCell>
            <TableCell className="font-medium">
                <div className="flex items-center gap-1.5">
                    <span>
                        {movement.member?.full_name ?? t('Unknown member')}
                    </span>
                    {movement.member?.is_deleted && <DeletedMemberIcon />}
                </div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">
                {movement.role && t(movement.role)}
            </TableCell>
            <TableCell className="hidden md:table-cell">
                {movement.effective_on ?? movement.created_at}
            </TableCell>
            <TableCell className="hidden md:table-cell">
                {movement.source && t(movement.source)}
            </TableCell>
            <TableCell className="hidden max-w-xs text-xs text-muted-foreground lg:table-cell">
                {movement.reason}
            </TableCell>
            <TableCell className="hidden xl:table-cell">
                {movement.created_by?.name}
            </TableCell>
        </TableRow>
    );
}
