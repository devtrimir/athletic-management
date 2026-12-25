import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Both links open in the same tab, with the filters of the report. */
export function ReportActions({
    printUrl,
    exportUrl,
}: {
    printUrl: string;
    exportUrl: string;
}) {
    const { t } = useTranslation();
    const actions = [
        { label: 'Print', url: printUrl, icon: Printer },
        { label: 'Export CSV', url: exportUrl, icon: Download },
    ];

    return actions.map(({ label, url, icon: Icon }) => (
        <Button
            key={label}
            variant="outline"
            size="sm"
            onClick={() => window.location.assign(url)}
        >
            <Icon className="mr-1.5 size-4" />
            {t(label)}
        </Button>
    ));
}
