import type { Auth } from '@/types/auth';
import type { FlashToast, SidebarState } from '@/types/ui';

declare module 'react' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            locale: string;
            translations: Record<string, string>;
            flash: { toast?: FlashToast; import_id?: number };
            sidebarState: SidebarState;
            isSectionMenuRail: boolean;
            tableColumns: string | null;
            /** Route names, such as "incharges.media". */
            hiddenProfileTabs: string[];
            serviceStatuses: {
                code: string;
                modules: string[];
                is_active: boolean;
            }[];
            organisation: { name: string };
            [key: string]: unknown;
        };
        flashDataType: {
            toast?: FlashToast;
            import_id?: number;
        };
    }
}
