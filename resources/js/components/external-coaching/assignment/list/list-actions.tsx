import { Link } from '@inertiajs/react';
import { Plus, Printer } from 'lucide-react';
import { create as createAssignment } from '@/actions/App/Http/Controllers/ExternalCoachingAssignmentController';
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
            {can('external-coaching-assignments.create') && (
                <Button asChild size="sm">
                    <Link href={createAssignment.url()}>
                        <Plus className="mr-1.5 h-4 w-4" />
                        {t('Add assignment')}
                    </Link>
                </Button>
            )}
        </>
    );
}
