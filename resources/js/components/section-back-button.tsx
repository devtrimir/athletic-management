import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { dashboard } from '@/routes';

/** Leaves a section for the page the user came from, however many of its pages they opened since. */
export function SectionBackButton({
    storageKey,
}: {
    /** Session storage key that holds the address of that page. */
    storageKey: string;
}) {
    const { t } = useTranslation();

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            onClick={() =>
                router.visit(
                    sessionStorage.getItem(storageKey) ?? dashboard.url(),
                )
            }
            data-test="section-back"
        >
            <ArrowLeft />
            {t('Back')}
        </Button>
    );
}
