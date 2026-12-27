import { Link } from '@inertiajs/react';
import { Download, Plus, Printer } from 'lucide-react';
import { create as createTournament } from '@/actions/App/Http/Controllers/TournamentController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function ListActions({
    selectedCount,
    onExport,
    onPrint,
}: {
    selectedCount: number;
    onExport: () => void;
    onPrint: () => void;
}) {
    const { t } = useTranslation();
    const label = (forAll: string, forSelected: string) =>
        selectedCount > 0
            ? t(forSelected).replace(':n', String(selectedCount))
            : t(forAll);

    return (
        <>
            <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="mr-1.5 h-4 w-4" />
                {label('Export tournaments', 'Export :n selected')}
            </Button>
            <Button variant="outline" size="sm" onClick={onPrint}>
                <Printer className="mr-1.5 h-4 w-4" />
                {label('Print listing', 'Print :n selected')}
            </Button>
            <Button asChild size="sm">
                <Link href={createTournament.url()}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('New tournament')}
                </Link>
            </Button>
        </>
    );
}
