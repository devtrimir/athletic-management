import type { MembersPrintProps } from '@/components/members/print/types';
import { PrintDocument } from '@/components/print/print-document';
import { useOrganisationName } from '@/hooks/use-organisation-name';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersPrint({
    columns,
    headings,
    rows,
    reportMeta,
}: MembersPrintProps) {
    const { t } = useTranslation();
    const organisationName = useOrganisationName();

    return (
        <PrintDocument
            organization={organisationName}
            title={t(reportMeta.title)}
            printedAt={reportMeta.printedAt}
            columns={columns}
            headings={headings}
            rows={rows}
            footerNote={t('Generated from official member records only.')}
        />
    );
}
