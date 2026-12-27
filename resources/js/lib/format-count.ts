/** A number with the Indian grouping, such as 1,50,000. */
export function formatCount(count: number): string {
    return count.toLocaleString('hi-IN');
}
