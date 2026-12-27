import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { create as createCalendar } from '@/actions/App/Http/Controllers/SportsCalendarController';
import { Button } from '@/components/ui/button';
import { useAuthorization } from '@/hooks/use-authorization';
import { useTranslation } from '@/hooks/use-translation';
import type { SportsCalendar } from '../types';
import { PrintDialog } from './print-dialog';

export function ListActions({ calendars }: { calendars: SportsCalendar[] }) {
    const { t } = useTranslation();
    const { can } = useAuthorization();

    return (
        <>
            {can('sports-calendars.create') && (
                <Button asChild size="sm">
                    <Link href={createCalendar.url()}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('Add competition')}
                    </Link>
                </Button>
            )}
            <PrintDialog calendars={calendars} />
        </>
    );
}
