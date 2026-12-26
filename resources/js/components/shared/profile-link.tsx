import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';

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
