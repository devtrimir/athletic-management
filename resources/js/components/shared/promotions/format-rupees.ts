/** An amount with the Indian grouping, such as "₹1,50,000.00". */
export function formatRupees(amount: string | null | undefined): string {
    if (!amount) {
        return '—';
    }

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(amount));
}
