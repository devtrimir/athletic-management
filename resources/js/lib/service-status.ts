import { humanizeCode } from '@/lib/print-values';

/** The modules in which a status can be used, with their names. */
export const STATUS_MODULES = [
    { value: 'members', label: 'Athletes' },
    { value: 'coaches', label: 'Coaches' },
    { value: 'incharges', label: 'Team prabharis' },
] as const;

export type StatusModule = (typeof STATUS_MODULES)[number]['value'];

/** Name of the status of an athlete, coach or team in-charge, as it is set in Settings. */
export function statusLabel(
    code: string | null | undefined,
    t: (key: string) => string,
): string {
    if (!code) {
        return '';
    }

    const key = `service_status.${code}`;
    const name = t(key);

    if (name !== key) {
        return name;
    }

    const translated = t(code);

    return translated === code ? humanizeCode(code) : translated;
}
