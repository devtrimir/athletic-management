import type { ReactNode } from 'react';
import Heading from '@/components/heading';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from '@/lib/service-status';

/** Page title, with a card that follows the name, PNO and status as they are typed. */
export function CoachFormHeader({
    title,
    description,
    photo,
    name,
    subtitle,
    status,
}: {
    title: string;
    description: string;
    photo: ReactNode;
    name: string;
    subtitle: string;
    status: string;
}) {
    const { t } = useTranslation();

    return (
        <div className="overflow-hidden rounded-xl border bg-card">
            <div className="border-b bg-muted/35 px-6 py-5">
                <Heading
                    variant="small"
                    title={title}
                    description={description}
                />
            </div>
            <div className="grid gap-4 px-6 py-5 md:grid-cols-[1fr_auto] md:items-center">
                <div className="flex min-w-0 items-center gap-4">
                    {photo}
                    <div className="min-w-0">
                        <p className="truncate text-lg font-semibold">{name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                            {subtitle}
                        </p>
                    </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border bg-background px-3 py-1 font-medium">
                        {status ? statusLabel(status, t) : t('Status pending')}
                    </span>
                </div>
            </div>
        </div>
    );
}
