import { usePage } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import { PRINT_LABELS } from './labels';

/** Text of the printed record: `text` for fixed labels, `t` for stored values such as statuses. */
export function usePrintText() {
    const { t } = useTranslation();
    const { locale } = usePage().props as { locale: string };

    function text(label: string): string {
        const entry = PRINT_LABELS[label];

        if (!entry) {
            return label;
        }

        return locale === 'en' ? entry.en : entry.hi;
    }

    return { t, text, locale };
}
