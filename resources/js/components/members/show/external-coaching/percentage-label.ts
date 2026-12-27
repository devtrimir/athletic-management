/** "66.1%", or a dash when no day counts. */
export function percentageLabel(percentage: number | null): string {
    return percentage === null ? '-' : `${percentage}%`;
}
