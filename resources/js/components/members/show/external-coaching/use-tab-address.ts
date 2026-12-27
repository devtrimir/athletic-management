import { router, usePage } from '@inertiajs/react';

type Changes = Partial<
    Record<'view' | 'training' | 'year' | 'month' | 'page', string | undefined>
>;

/** The view, the filters and the month are kept in the address, next to what is already there. */
export function useTabAddress() {
    const { url } = usePage();

    /** The address with these changes. It always starts at the first page of a list. */
    function addressWith(changes: Changes): string {
        const [path, query = ''] = url.split('?');
        const params = new URLSearchParams(query);
        params.delete('page');

        for (const [key, value] of Object.entries(changes)) {
            if (value) {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        }

        return params.size > 0 ? `${path}?${params.toString()}` : path;
    }

    function open(changes: Changes): void {
        router.visit(addressWith(changes), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }

    return { addressWith, open };
}
