import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { Eye, IdCard, Mail, Phone, ShieldCheck } from 'lucide-react';
import { show } from '@/actions/App/Http/Controllers/TeamController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { Team } from './types';

function ContactCard({
    icon: Icon,
    iconClass,
    label,
    value,
    valueClass = '',
}: {
    icon: LucideIcon;
    iconClass: string;
    label: string;
    value: string | null | undefined;
    valueClass?: string;
}) {
    return (
        <div className="flex items-start gap-2 rounded-lg border p-3">
            <Icon className={`mt-0.5 h-4 w-4 ${iconClass}`} />
            <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`font-medium ${valueClass}`}>{value ?? ''}</p>
            </div>
        </div>
    );
}

function AssignmentLine({
    label,
    value,
}: {
    label: string;
    value: string | null | undefined;
}) {
    return (
        <div className="flex items-start justify-between gap-3">
            <span className="text-muted-foreground">{label}</span>
            <span className="text-right font-medium">{value ?? ''}</span>
        </div>
    );
}

/** Details of the team's current in-charge. */
export function InchargeDialog({
    team,
    onClose,
}: {
    team: Team | null;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const assignment = team?.current_incharge_assignment ?? null;
    const displayName = assignment?.full_name ?? team?.in_charge ?? null;

    return (
        <Dialog
            open={team !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{t('In-charge details')}</DialogTitle>
                    <DialogDescription>
                        {team?.name ?? t('Team')}
                    </DialogDescription>
                </DialogHeader>

                {team && (
                    <div className="space-y-4">
                        <div className="rounded-lg border bg-indigo-50/70 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-lg font-semibold">
                                        {displayName ?? t('Unassigned')}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {assignment?.designation ??
                                            assignment?.rank ??
                                            ''}
                                    </p>
                                </div>
                                <Badge className="bg-indigo-600 text-white">
                                    {assignment ? t('Current') : t('Legacy')}
                                </Badge>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <ContactCard
                                icon={IdCard}
                                iconClass="text-sky-600 dark:text-sky-300"
                                label={t('PNO')}
                                value={assignment?.pno}
                            />
                            <ContactCard
                                icon={ShieldCheck}
                                iconClass="text-emerald-600 dark:text-emerald-300"
                                label={t('Rank')}
                                value={assignment?.rank}
                            />
                            <ContactCard
                                icon={Phone}
                                iconClass="text-orange-600 dark:text-orange-300"
                                label={t('Mobile')}
                                value={assignment?.mobile}
                            />
                            <ContactCard
                                icon={Mail}
                                iconClass="text-rose-600 dark:text-rose-300"
                                label={t('Email')}
                                value={assignment?.email}
                                valueClass="break-all"
                            />
                        </div>
                        <div className="grid gap-2 rounded-lg border p-3 text-sm">
                            <AssignmentLine
                                label={t('Assigned on')}
                                value={assignment?.assigned_at}
                            />
                            <AssignmentLine
                                label={t('Reason')}
                                value={assignment?.assignment_reason}
                            />
                            <AssignmentLine
                                label={t('Remarks')}
                                value={assignment?.remarks}
                            />
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>
                        {t('Close')}
                    </Button>
                    {team && (
                        <Button asChild>
                            <Link href={show.url(team.id)}>
                                <Eye className="mr-1.5 h-4 w-4" />
                                {t('Open team')}
                            </Link>
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
