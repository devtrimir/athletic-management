import { todayIsoDate } from '@/lib/dates';
import { escapeHtml } from '@/lib/escape-html';
import type { RankOption } from '@/lib/ranks';
import type { Session } from '../show/types';
import type { PrintOptions } from './print-options';
import { printScript } from './print-script';
import { printStyles } from './print-styles';
import { printToolbar } from './print-toolbar';
import { summarySection } from './summary-section';
import { teamReport } from './team-report';
import type { PrintTeam, TeamPrintReport, Translate } from './types';

type PrintDocument = {
    /** The single team being printed, or null when printing a list of teams. */
    team: PrintTeam | null;
    reports: TeamPrintReport[];
    session: Session | undefined;
    selectedSessionId: number | null;
    ranks: RankOption[];
    options: PrintOptions;
    organisationName: string;
    t: Translate;
};

function documentTitle({ team, options, t }: PrintDocument): string {
    if (options.isSummaryReport) {
        return t('Sankhyatmak');
    }

    return team ? `${team.name} - ${t('Team roster')}` : t('Teams roster');
}

/** The browser suggests the document title as the PDF file name. */
function fileName({ team, session, options }: PrintDocument): string {
    const date = todayIsoDate().replaceAll('-', '');
    const sessionName = session?.name ?? 'session';
    let name = `uppscb-teams-${sessionName}-${date}`;

    if (options.isSummaryReport) {
        name = `uppscb-team-sankhyatmak-${sessionName}-${date}`;
    } else if (team) {
        name = `uppscb-team-${team.name}-${team.id}-${date}`;
    }

    return name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

function letterhead({ options, organisationName, t }: PrintDocument): string {
    const name = escapeHtml(organisationName);
    const subtitle = options.isSummaryReport
        ? t('Summary report')
        : t('Team roster report');

    return `
        <div class="letterhead">
            <img class="letterhead-logo" src="/logo.jpg" alt="${name}" />
            <div>
                <div class="letterhead-title">${name}</div>
                <div class="letterhead-subtitle">${escapeHtml(subtitle)}</div>
            </div>
        </div>`;
}

/** The whole printable page as HTML. It replaces the application page. */
export function teamPrintDocument(print: PrintDocument): string {
    const { reports, options, session, t } = print;
    const hasRemovedPlayers = reports.some(
        (report) => report.removedMembers.length > 0,
    );
    const content = options.isSummaryReport
        ? summarySection(reports, t)
        : reports.map((report) => teamReport(report, options, print)).join('');

    return `<!doctype html>
        <html>
            <head>
                <meta charset="utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>${escapeHtml(fileName(print))}</title>
                <style>${printStyles(options.orientation)}</style>
            </head>
            <body>
                ${printToolbar(options, hasRemovedPlayers, t)}
                ${letterhead(print)}
                <header class="doc-head">
                    <h1 class="doc-title">${escapeHtml(documentTitle(print))}</h1>
                    <p class="doc-subtitle">${escapeHtml(print.organisationName)}</p>
                </header>
                <p class="meta">${t('Session')}: ${escapeHtml(session?.name)}</p>
                ${content}
                <script>${printScript(options.isSummaryReport)}</script>
            </body>
        </html>`;
}
