import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportEntry, ReportGroup } from './report-groups';

function ReportRow({ report }: { report: ReportEntry }) {
    const { t } = useTranslation();

    return (
        <li>
            <Link
                href={ReportController.show.url(report.key)}
                prefetch
                className="group flex items-center gap-3 px-4 py-3 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted"
            >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <report.icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                        {t(report.name)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                        {t(report.description)}
                    </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
            </Link>
        </li>
    );
}

/** One group of the reports page, with a row for each report. */
export function ReportGroupCard({ group }: { group: ReportGroup }) {
    const { t } = useTranslation();

    return (
        <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <h3 className="border-b bg-muted/40 px-4 py-2.5 text-sm font-semibold">
                {t(group.title)}
            </h3>
            <ul className="divide-y">
                {group.reports.map((report) => (
                    <ReportRow key={report.key} report={report} />
                ))}
            </ul>
        </section>
    );
}
