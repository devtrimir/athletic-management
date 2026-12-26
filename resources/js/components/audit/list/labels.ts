/** "external_coach" -> "external coach". Audit values stay in lower case. */
export function auditLabel(value: string): string {
    return value.replaceAll('_', ' ');
}
