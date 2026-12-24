import { Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Download,
    Printer,
    RotateCcw,
    Trash2,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import {
    create as createCoach,
    show as coachShow,
} from '@/actions/App/Http/Controllers/CoachController';
import {
    edit as editMember,
    preview as previewMember,
    restore as restoreMember,
} from '@/actions/App/Http/Controllers/MemberController';
import { ArchivedMemberActionDialog } from '@/components/members/deletion/archived-member-action-dialog';
import { DeleteMemberDialog } from '@/components/members/deletion/delete-member-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { MemberExportDialog } from './member-export-dialog';
import type { LinkedCoach, Member } from './types';

export function MemberProfileHeader({
    member,
    linkedCoach,
    ranks,
    backUrl,
    canDeleteMember,
    canRestoreMember,
}: {
    member: Member;
    linkedCoach?: LinkedCoach | null;
    ranks: RankOption[];
    backUrl: string;
    canDeleteMember: boolean;
    canRestoreMember: boolean;
}) {
    const { t } = useTranslation();
    const [exportOpen, setExportOpen] = useState(false);

    return (
        <div className="flex items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    {member.full_name}
                </h1>
                {member.pno ? (
                    <p className="text-sm text-muted-foreground">
                        {t('PNO')}: {member.pno}
                    </p>
                ) : null}
            </div>

            <div className="flex shrink-0 flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" asChild>
                    <Link href={backUrl}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Back')}
                    </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                    <Link href={previewMember.url(member)}>
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print preview')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setExportOpen(true)}
                >
                    <Download className="mr-1.5 h-4 w-4" />
                    {t('Export')}
                </Button>
                {linkedCoach ? (
                    <Button variant="outline" size="sm" asChild>
                        <Link href={coachShow.url(linkedCoach.id)}>
                            <UserRound className="mr-1.5 h-4 w-4" />
                            {t('Athlete Coach')}
                        </Link>
                    </Button>
                ) : (
                    <Button variant="outline" size="sm" asChild>
                        <Link
                            href={createCoach.url({
                                query: { member_id: member.id },
                            })}
                        >
                            <UserRound className="mr-1.5 h-4 w-4" />
                            {t('Register as Coach')}
                        </Link>
                    </Button>
                )}
                <Button variant="outline" size="sm" asChild>
                    <Link href={editMember.url(member)}>{t('Edit')}</Link>
                </Button>
                {member.deleted_at ? (
                    <>
                        {canRestoreMember && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200"
                                onClick={() =>
                                    router.post(restoreMember.url(member.id))
                                }
                            >
                                <RotateCcw className="mr-1.5 h-4 w-4" />
                                {t('Restore member')}
                            </Button>
                        )}
                        {canDeleteMember && (
                            <ArchivedMemberActionDialog
                                member={member}
                                trigger={
                                    <Button variant="destructive" size="sm">
                                        <Trash2 className="mr-1.5 h-4 w-4" />
                                        {t('Delete / Restore')}
                                    </Button>
                                }
                            />
                        )}
                    </>
                ) : (
                    canDeleteMember && (
                        <DeleteMemberDialog
                            member={member}
                            trigger={
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-1.5 h-4 w-4" />
                                    {t('Delete')}
                                </Button>
                            }
                        />
                    )
                )}
            </div>

            <MemberExportDialog
                member={member}
                ranks={ranks}
                open={exportOpen}
                onOpenChange={setExportOpen}
            />
        </div>
    );
}
