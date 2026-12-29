import { router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { strengthReportUrl } from './strength-urls';
import { STRENGTH_URL_KEY } from './use-remember-strength-url';

/** Leads from the names back to the numbers, with the tab and filters they had. */
export function StrengthBackButton({ groupBy }: { groupBy: string }) {
    const { t } = useTranslation();

    return (
        <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() =>
                router.visit(
                    sessionStorage.getItem(STRENGTH_URL_KEY) ??
                        strengthReportUrl(groupBy),
                )
            }
        >
            <ArrowLeft className="size-4" />
            {t('Back to Strength Report')}
        </Button>
    );
}
