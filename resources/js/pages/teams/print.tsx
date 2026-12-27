import { Head } from '@inertiajs/react';
import { useEffect } from 'react';
import { teamPrintDocument } from '@/components/teams/print/print-document';
import { readPrintOptions } from '@/components/teams/print/print-options';
import type { TeamPrintPageProps } from '@/components/teams/print/types';
import { useOrganisationName } from '@/hooks/use-organisation-name';
import { useTranslation } from '@/hooks/use-translation';

export default function TeamsPrint({
    team,
    sessions = [],
    selectedSessionId,
    members = [],
    removedMembers = [],
    coaches = [],
    printTeams = [],
    ranks = [],
}: TeamPrintPageProps) {
    const { t } = useTranslation();
    const organisationName = useOrganisationName();
    const session = sessions.find(({ id }) => id === selectedSessionId);
    const options = readPrintOptions(
        typeof window === 'undefined' ? '' : window.location.search,
    );
    const isBulkPrint = printTeams.length > 0;
    const html = teamPrintDocument({
        team: isBulkPrint ? null : team,
        reports: isBulkPrint
            ? printTeams
            : [{ team, members, removedMembers, coaches }],
        session,
        selectedSessionId,
        ranks,
        options,
        organisationName,
        t,
    });

    useEffect(() => {
        document.open();
        document.write(html);
        document.close();
    }, [html]);

    const title = options.isSummaryReport
        ? t('Sankhyatmak')
        : `${team.name} — ${t('Team roster')}`;

    return (
        <Head title={`${title} ${session?.name ? `(${session.name})` : ''}`} />
    );
}
