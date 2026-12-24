import { useChannel } from '@laravel/echo-react';
import { useEffect } from 'react';

/** Temporary subscription diagnostics: remove once resolved. */
export function useImportChannelLog(organizationId: number): void {
    const { channel } = useChannel(`organization.${organizationId}`);

    useEffect(() => {
        const instance = channel();

        if (instance === null || !('name' in instance)) {
            console.warn('[import] channel instance not ready');

            return;
        }

        console.log('[import] subscribing to channel', instance.name);

        instance.subscribed(() => {
            console.log('[import] channel subscribed OK', instance.name);
        });
        instance.error((error: unknown) => {
            console.error('[import] channel subscription error', error);
        });
    }, [channel]);
}
