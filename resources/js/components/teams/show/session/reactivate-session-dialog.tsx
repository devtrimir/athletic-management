import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { coachRoleLabel } from '@/lib/coach';
import type { RankOption } from '@/lib/ranks';
import { memberEnglishName, memberProfileDetails } from '../member-details';
import type { RosterMember } from '../types';
import { useMemberName } from '../use-member-name';
import { RestorePicker } from './restore-picker';
import type { ReactivateSession } from './use-reactivate-session';

export function ReactivateSessionDialog({
    reactivateSession,
    ranks,
}: {
    reactivateSession: ReactivateSession;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const { open, mode, setMode, members, coaches, cancel, submit } =
        reactivateSession;

    return (
        <Dialog open={open} onOpenChange={(next) => !next && cancel()}>
            <DialogContent
                className="max-h-[86vh] w-[96vw] max-w-[900px] overflow-hidden xl:max-w-[1100px]"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>{t('Reactivate session')}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
                        {mode === 'fresh'
                            ? t(
                                  'This session will be marked active without restoring removed records.',
                              )
                            : t(
                                  'Restore selected removed members/coaches before activating the session.',
                              )}
                    </div>

                    <div className="space-y-2">
                        <label className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                            <Checkbox
                                checked={mode === 'fresh'}
                                onCheckedChange={() => setMode('fresh')}
                            />
                            <span>{t('Mark as fresh')}</span>
                        </label>
                        <label className="flex items-start gap-2 rounded-lg border p-3 text-sm">
                            <Checkbox
                                checked={mode === 'restore'}
                                onCheckedChange={() => setMode('restore')}
                            />
                            <span>
                                {t('Restore selected removed members/coaches')}
                            </span>
                        </label>
                    </div>

                    {mode === 'restore' && (
                        <>
                            <RestorePicker
                                {...members}
                                title={t('Removed members')}
                                emptyMessage={t(
                                    'No removed members available.',
                                )}
                                searchPlaceholder={t(
                                    'Search removed members by name or PNO',
                                )}
                                renderRow={(member) => (
                                    <RemovedMemberLabel
                                        member={member}
                                        ranks={ranks}
                                    />
                                )}
                            />
                            <RestorePicker
                                {...coaches}
                                title={t('Removed coaches')}
                                emptyMessage={t(
                                    'No removed coaches available.',
                                )}
                                searchPlaceholder={t(
                                    'Search removed coaches by name or PNO',
                                )}
                                renderRow={(coach) => (
                                    <span>
                                        {coach.full_name}
                                        <span className="ml-2 text-xs text-muted-foreground">
                                            {coachRoleLabel(coach.role, t)}
                                        </span>
                                    </span>
                                )}
                            />
                        </>
                    )}
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={cancel}>
                        {t('Cancel')}
                    </Button>
                    <Button type="button" onClick={submit}>
                        {t('Confirm')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function RemovedMemberLabel({
    member,
    ranks,
}: {
    member: RosterMember;
    ranks: RankOption[];
}) {
    const { t } = useTranslation();
    const memberName = useMemberName(ranks);
    const englishName = memberEnglishName(member);
    const details = memberProfileDetails(member);

    return (
        <div>
            <div>{memberName(member)}</div>
            {englishName && (
                <div className="mt-0.5 text-xs text-muted-foreground">
                    {t('English')}: {englishName}
                </div>
            )}
            {details.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1 text-xs text-muted-foreground">
                    {details.map((detail) => (
                        <Badge
                            key={detail}
                            variant="secondary"
                            className="h-6 px-2 py-0.5 text-[11px]"
                        >
                            {detail}
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
}
