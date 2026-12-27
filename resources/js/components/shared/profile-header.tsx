import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

/** Name of a person with the buttons of the profile page. */
export function ProfileHeader({
    name,
    subtitle,
    backUrl,
    children,
}: {
    name: string;
    subtitle?: string | null;
    backUrl: string;
    /** The buttons after "Back", with `variant="outline"` and `size="sm"`. */
    children: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
                {subtitle ? (
                    <p className="text-sm text-muted-foreground">{subtitle}</p>
                ) : null}
            </div>

            <div className="flex flex-wrap gap-2 sm:justify-end">
                <Button variant="outline" size="sm" asChild>
                    <Link href={backUrl}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Back')}
                    </Link>
                </Button>
                {children}
            </div>
        </div>
    );
}
