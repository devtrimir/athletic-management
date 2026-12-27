import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSectionMenuRail } from '@/hooks/use-section-menu-rail';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';

/** Leaves a section for the page the user came from, however many of its pages they opened since. */
export function SectionBackButton({
    storageKey,
}: {
    /** Session storage key that holds the address of that page. */
    storageKey: string;
}) {
    const { t } = useTranslation();
    const { isRail } = useSectionMenuRail();

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn('shrink-0', isRail && 'lg:w-8 lg:px-0')}
            title={t('Back')}
            onClick={() =>
                router.visit(
                    sessionStorage.getItem(storageKey) ?? dashboard.url(),
                )
            }
            data-test="section-back"
        >
            <ArrowLeft />
            <span className={cn(isRail && 'lg:sr-only')}>{t('Back')}</span>
        </Button>
    );
}
