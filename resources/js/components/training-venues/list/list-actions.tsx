import { Link } from '@inertiajs/react';
import { Plus, Printer } from 'lucide-react';
import { create as createVenue } from '@/actions/App/Http/Controllers/TrainingVenueController';
import { Button } from '@/components/ui/button';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';

export function ListActions({ onPrint }: { onPrint: () => void }) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <>
            <Button type="button" variant="outline" size="sm" onClick={onPrint}>
                <Printer className="mr-1.5 h-4 w-4" />
                {t('Print')}
            </Button>
            {can('training-venues.create') && (
                <Button asChild size="sm">
                    <Link href={createVenue.url()}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('Add venue')}
                    </Link>
                </Button>
            )}
        </>
    );
}
