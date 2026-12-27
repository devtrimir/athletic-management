import { Link } from '@inertiajs/react';
import * as ReportController from '@/actions/App/Http/Controllers/ReportController';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/hooks/use-translation';
import type { ReportEntry } from './report-groups';

export function ReportCard({ report }: { report: ReportEntry }) {
    const { t } = useTranslation();

    return (
        <Link href={ReportController.show.url(report.key)} prefetch>
            <Card className="h-full py-4 transition-colors hover:bg-muted/50">
                <CardHeader className="px-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                        <report.icon className="size-4 shrink-0 text-muted-foreground" />
                        {t(report.name)}
                    </CardTitle>
                    <CardDescription>{t(report.description)}</CardDescription>
                </CardHeader>
            </Card>
        </Link>
    );
}
