import { Link } from '@inertiajs/react';

/** Label with its value below, for use inside a `<dl>`. With `href`, the value is a link. */
export function Detail({
    label,
    value,
    href,
}: {
    label: string;
    value: string;
    href?: string;
}) {
    return (
        <div className="min-w-0">
            <dt className="text-xs font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="mt-1 font-medium break-words">
                {href ? (
                    <Link href={href} className="text-primary hover:underline">
                        {value}
                    </Link>
                ) : (
                    value
                )}
            </dd>
        </div>
    );
}
