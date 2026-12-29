import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { ColorIcon } from '@/components/shared/color-icon';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes/external-coach';

/** Heading of a page in the external coach portal, with the way back to the dashboard. */
export function PortalHeader({
    icon,
    title,
    description,
    actions,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    /** Instead of the way back. Several buttons need a wider screen to fit beside the title. */
    actions?: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <header className="max-w-full min-w-0 rounded-lg border bg-card px-4 py-4 shadow-sm sm:px-5">
            <div
                className={cn(
                    'flex flex-col gap-4',
                    actions
                        ? 'lg:flex-row lg:items-center lg:justify-between'
                        : 'sm:flex-row sm:items-center sm:justify-between',
                )}
            >
                <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium tracking-normal text-muted-foreground uppercase">
                        <ColorIcon icon={icon} className="size-4" />
                        {t('External training portal')}
                    </div>
                    <h1 className="mt-1 text-xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>

                {actions ?? <BackToDashboard />}
            </div>
        </header>
    );
}

function BackToDashboard() {
    const { t } = useTranslation();

    return (
        <Button
            asChild
            variant="outline"
            className="w-full max-w-full min-w-0 whitespace-normal sm:w-auto sm:shrink-0"
        >
            <Link href={dashboard.url()}>
                <ArrowLeft className="size-4" />
                {t('Dashboard')}
            </Link>
        </Button>
    );
}
