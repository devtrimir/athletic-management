import { Link } from '@inertiajs/react';
import { Download, Plus, Printer } from 'lucide-react';
import { create as createExternalCoach } from '@/actions/App/Http/Controllers/ExternalCoachController';
import { Button } from '@/components/ui/button';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';

export function ListActions({
    selectedCount,
    onPrint,
    isExporting,
    onExport,
}: {
    selectedCount: number;
    onPrint: () => void;
    /** While the coaches of all pages are being loaded. */
    isExporting: boolean;
    onExport: () => void;
}) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <>
            {can('coaches.print') && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onPrint}
                >
                    <Printer className="mr-1.5 h-4 w-4" />
                    {t('Print')}
                </Button>
            )}
            {can('coaches.export') && (
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isExporting}
                    onClick={onExport}
                >
                    <Download className="mr-1.5 h-4 w-4" />
                    {selectedCount > 0
                        ? `${t('Export CSV')} (${selectedCount})`
                        : t('Export CSV')}
                </Button>
            )}
            {can('external-coaches.create') && (
                <Button asChild size="sm">
                    <Link href={createExternalCoach.url()}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('Create external coach')}
                    </Link>
                </Button>
            )}
        </>
    );
}
