/** Browsers give access to the camera and the location only on a secure page. */
export function isSecurePage(): boolean {
    if (typeof window === 'undefined') {
        return true;
    }

    return (
        window.isSecureContext ||
        ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)
    );
}

/** Address of this page over HTTPS, or null when it is already open that way. */
export function securePageUrl(): string | null {
    if (
        typeof window === 'undefined' ||
        window.location.protocol === 'https:'
    ) {
        return null;
    }

    const { host, pathname, search } = window.location;

    return `https://${host}${pathname}${search}`;
}
