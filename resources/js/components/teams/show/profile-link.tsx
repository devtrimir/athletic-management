import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';

/** Link to a player's or coach's profile, opened in a new tab. */
export function ProfileLink({
    href,
    children,
}: {
    href: string;
    children: ReactNode;
}) {
    return (
        <Link
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-primary hover:underline"
        >
            {children}
        </Link>
    );
}

export function PlayerCoachTag() {
    const { t } = useTranslation();

    return (
        <Badge
            variant="outline"
            className="border-primary/40 px-1.5 py-0 text-[10px] text-primary"
        >
            {t('Player-Coach')}
        </Badge>
    );
}
