import { Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Language, back and print buttons above the sheet; hidden on paper. */
export function PrintToolbar({
    breadcrumb,
    backUrl,
    onPrint,
}: {
    breadcrumb: string;
    backUrl: string;
    onPrint: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-start justify-between gap-4 print:hidden">
            <div className="space-y-1">
                <div className="text-xs text-muted-foreground">
                    {breadcrumb}
                </div>
                <h1 className="text-2xl font-bold">{t('Print preview')}</h1>
                <div className="pt-1">
                    <LocaleSwitcher />
                </div>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" asChild>
                    <Link href={backUrl}>
                        <ArrowLeft className="mr-1.5 size-4" />
                        {t('Back')}
                    </Link>
                </Button>
                <Button type="button" onClick={onPrint}>
                    <Printer className="mr-1.5 size-4" />
                    {t('Print')}
                </Button>
            </div>
        </div>
    );
}
