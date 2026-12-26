import { router } from '@inertiajs/react';
import SportController from '@/actions/App/Http/Controllers/Settings/SportController';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import type { SportSwitcherItem } from './types';

/** Opens the same page for another sport. */
export function SportSwitcher({
    sportId,
    sports,
}: {
    sportId: number;
    sports: SportSwitcherItem[];
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-2 sm:min-w-80">
            <span className="text-sm font-medium">{t('Change sport')}</span>
            <Select
                value={String(sportId)}
                onValueChange={(id) =>
                    router.visit(SportController.show.url(Number(id)))
                }
            >
                <SelectTrigger>
                    <SelectValue placeholder={t('Select sport')} />
                </SelectTrigger>
                <SelectContent>
                    {sports.map((sport) => (
                        <SelectItem key={sport.id} value={String(sport.id)}>
                            {sport.name}
                            {sport.code && ` (${sport.code})`}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
