import { usePage } from '@inertiajs/react';
import { useTranslation } from '@/hooks/use-translation';
import type { FilterOption } from '@/lib/filter-option';
import { statusLabel } from '@/lib/service-status';
import type { StatusModule } from '@/lib/service-status';

/**
 * The statuses of one module, from Settings. `forForm` has those that can still be
 * given to a person, `forFilter` also has those that are switched off.
 */
export function useStatusOptions(
    module: StatusModule,
    /** Stays in the form, also when it is no longer offered. */
    currentStatus?: string | null,
): { forForm: FilterOption[]; forFilter: FilterOption[] } {
    const { t } = useTranslation();
    const { serviceStatuses } = usePage().props;

    const inModule = serviceStatuses.filter(({ modules }) =>
        modules.includes(module),
    );
    const toOption = ({ code }: { code: string }) => ({
        value: code,
        label: statusLabel(code, t),
    });

    return {
        forForm: serviceStatuses
            .filter(
                (status) =>
                    status.code === currentStatus ||
                    (status.is_active && inModule.includes(status)),
            )
            .map(toOption),
        forFilter: inModule.map(toOption),
    };
}
