import type { ReactNode } from 'react';
import { DetailItem } from '@/components/shared/detail-item';
import { useTranslation } from '@/hooks/use-translation';

type SportCard = {
    id: number;
    name: string;
    badge?: ReactNode;
    /** Only the details with a value are shown. */
    details?: { label: string; value: string | null | undefined }[];
};

/** The sports of a profile, one small card each. */
export function SportCards({ sports }: { sports: SportCard[] }) {
    const { t } = useTranslation();

    if (sports.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                {t('No sports recorded yet.')}
            </p>
        );
    }

    return (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(16rem,100%),1fr))] gap-3">
            {sports.map((sport) => {
                const details = (sport.details ?? []).filter(
                    (detail) => detail.value,
                );

                return (
                    <div key={sport.id} className="rounded-md border p-3">
                        <div className="flex items-center justify-between gap-2 font-medium">
                            {sport.name}
                            {sport.badge}
                        </div>
                        {details.length > 0 && (
                            <dl className="mt-2 space-y-2">
                                {details.map((detail) => (
                                    <DetailItem
                                        key={detail.label}
                                        {...detail}
                                    />
                                ))}
                            </dl>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
