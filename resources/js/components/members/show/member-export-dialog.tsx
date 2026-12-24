import { usePage } from '@inertiajs/react';
import { show as exportMember } from '@/actions/App/Http/Controllers/MemberExportController';
import { ExportColumnsDialog } from '@/components/members/export-columns-dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { RankOption } from '@/lib/ranks';
import { EXPORT_COLUMNS, printMember } from './member-export';
import type { Member } from './types';

export function MemberExportDialog({
    member,
    ranks,
    open,
    onOpenChange,
}: {
    member: Member;
    ranks: RankOption[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    return (
        <ExportColumnsDialog
            title={t('Export member')}
            description={member.full_name}
            columns={EXPORT_COLUMNS}
            open={open}
            onOpenChange={onOpenChange}
            onPrint={(columns) =>
                printMember(member, columns, { ranks, locale, t })
            }
            onDownload={(columns) => {
                window.location.href = exportMember.url(member, {
                    query: { columns },
                });
            }}
        />
    );
}
