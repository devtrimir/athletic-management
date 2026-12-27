import { Link } from '@inertiajs/react';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function EventActions({
    eventUrl,
    canEdit,
    onEdit,
    onDelete,
}: {
    eventUrl: string;
    canEdit: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-center gap-1">
            <Button variant="ghost" size="icon" title={t('View')} asChild>
                <Link href={eventUrl}>
                    <Eye className="h-4 w-4 text-sky-600" />
                    <span className="sr-only">{t('View')}</span>
                </Link>
            </Button>
            <Button
                variant="ghost"
                size="icon"
                title={
                    canEdit
                        ? t('Edit event')
                        : t(
                              'Event cannot be edited after participants are added',
                          )
                }
                disabled={!canEdit}
                onClick={onEdit}
            >
                <Pencil className="h-4 w-4 text-amber-600" />
                <span className="sr-only">{t('Edit event')}</span>
            </Button>
            <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                title={t('Delete event')}
                onClick={onDelete}
            >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">{t('Delete event')}</span>
            </Button>
        </div>
    );
}
