import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { hasServerErrors } from './use-achievement-dialog';

export function DeleteAchievementButton({ url }: { url: string }) {
    const { t } = useTranslation();

    return (
        <Button
            size="icon"
            variant="ghost"
            className="size-8 text-destructive hover:text-destructive"
            onClick={() =>
                router.delete(url, {
                    preserveScroll: true,
                    preserveState: hasServerErrors,
                })
            }
        >
            <Trash2 className="size-4" />
            <span className="sr-only">{t('Delete')}</span>
        </Button>
    );
}
