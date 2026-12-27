import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';

/** Name and photo at the start of a printed record; the details go below the name. */
export function PrintIdentity({
    name,
    photoPath,
    children,
}: {
    name: string;
    photoPath: string | null | undefined;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex items-start gap-4 print:gap-3">
            <div className="min-w-0 flex-1 space-y-3 print:space-y-2">
                <div>
                    <div className="text-2xl leading-tight font-bold text-foreground print:text-[16px]">
                        {name}
                    </div>
                    <div className="mt-2 border-b border-neutral-200 print:mt-1.5" />
                </div>
                {children}
            </div>
            <div className="size-28 shrink-0 overflow-hidden rounded-md border bg-muted print:size-24">
                {photoPath ? (
                    <img
                        src={`/storage/${photoPath}`}
                        alt={name}
                        className="size-full object-cover"
                    />
                ) : (
                    <div className="flex size-full items-center justify-center px-2 text-center text-xs text-muted-foreground print:text-[9px]">
                        {t('No photo')}
                    </div>
                )}
            </div>
        </div>
    );
}
