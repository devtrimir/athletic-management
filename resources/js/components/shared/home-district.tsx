import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

/** Without an id it was typed, because it is outside the state. */
export type HomeDistrictDetails = {
    id: number | null;
    name: string;
    is_other?: boolean;
};

export function HomeDistrict({
    district,
}: {
    district: HomeDistrictDetails | null;
}) {
    const { t } = useTranslation();

    if (!district?.name) {
        return '—';
    }

    return (
        <span className="inline-flex items-center gap-1.5">
            <span>{district.name}</span>
            {district.is_other && (
                <Badge
                    variant="outline"
                    className="border-muted-foreground/30 px-1.5 py-0 text-[10px] font-normal text-muted-foreground"
                >
                    {t('Out of State')}
                </Badge>
            )}
        </span>
    );
}
