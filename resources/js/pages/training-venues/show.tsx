import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Pencil } from 'lucide-react';
import {
    edit as editVenue,
    index as venuesIndex,
} from '@/actions/App/Http/Controllers/TrainingVenueController';
import Heading from '@/components/heading';
import { VenueDetails } from '@/components/training-venues/show/venue-details';
import type { TrainingVenue } from '@/components/training-venues/types';
import { Button } from '@/components/ui/button';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';

export default function TrainingVenuesShow({
    trainingVenue: venue,
}: {
    trainingVenue: TrainingVenue;
}) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <>
            <Head title={venue.name} />
            <div className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <Heading
                        title={venue.name}
                        description={venue.code ?? t('Training venue')}
                    />
                    <div className="flex gap-2">
                        <Button asChild variant="outline">
                            <Link href={venuesIndex.url()}>
                                <ArrowLeft className="size-4" />
                                {t('Back')}
                            </Link>
                        </Button>
                        {can('training-venues.update') && (
                            <Button asChild>
                                <Link href={editVenue.url(venue.id)}>
                                    <Pencil className="size-4" />
                                    {t('Edit')}
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
                <VenueDetails venue={venue} />
            </div>
        </>
    );
}
