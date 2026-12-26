import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Shown in place of data that could not be loaded. */
export function LoadError({ className }: { className?: string }) {
    const { t } = useTranslation();

    return (
        <p role="alert" className={cn('text-sm text-destructive', className)}>
            {t('Could not load details.')}
        </p>
    );
}
