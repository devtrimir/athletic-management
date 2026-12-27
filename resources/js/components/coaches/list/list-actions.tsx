import { Link } from '@inertiajs/react';
import { Download, Plus, Printer } from 'lucide-react';
import { create as createCoach } from '@/actions/App/Http/Controllers/CoachController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function ListActions({
    selectedCount,
    onPrint,
    onExport,
}: {
    selectedCount: number;
    onPrint: () => void;
    onExport: () => void;
}) {
    const { t } = useTranslation();

    return (
        <>
            <Button variant="outline" size="sm" onClick={onPrint}>
                <Printer className="mr-1.5 h-4 w-4" />
                {t('Print')}
            </Button>
            <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="mr-1.5 h-4 w-4" />
                {selectedCount > 0
                    ? t('Export :n selected').replace(
                          ':n',
                          String(selectedCount),
                      )
                    : t('Export coaches')}
            </Button>
            <Button asChild size="sm">
                <Link href={createCoach.url()}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('New coach')}
                </Link>
            </Button>
        </>
    );
}
