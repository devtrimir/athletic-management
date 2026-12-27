import { useDebouncedSearch } from '@/hooks/use-listing-filters';
import { useTranslation } from '@/hooks/use-translation';

/** The search box of a report. It finds a name or a PNO. */
export function useReportSearch(
    current: string | undefined,
    onApply: (text: string) => void,
) {
    const { t } = useTranslation();
    const [value, onChange] = useDebouncedSearch(current, onApply);

    return { value, onChange, placeholder: t('Search by name or PNO…') };
}
