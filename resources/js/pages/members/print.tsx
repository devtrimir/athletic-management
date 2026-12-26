import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { PrintedMembersTable } from '@/components/members/print/printed-members-table';
import type { MembersPrintProps } from '@/components/members/print/types';
import { PrintSheet } from '@/components/print/print-sheet';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersPrint({
    columns,
    headings,
    rows,
    reportMeta,
}: MembersPrintProps) {
    const { t } = useTranslation();
    const [orientation, setOrientation] =
        useState<PrintOrientation>('landscape');
    const title = t(reportMeta.title);

    return (
        <>
            <Head title={title} />
            <PrintSheet
                title={title}
                printedAt={reportMeta.printedAt}
                info={[`${t('Total')}: ${rows.length}`]}
                orientation={orientation}
                onOrientationChange={setOrientation}
                // The list opened this page in a new tab, so there is no page to go back to.
                onBack={() => window.close()}
            >
                <PrintedMembersTable
                    columns={columns}
                    headings={headings}
                    rows={rows}
                />
                <div className="muted" style={{ textAlign: 'center' }}>
                    {t('Generated from official member records only.')}
                </div>
            </PrintSheet>
        </>
    );
}
