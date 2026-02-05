/**
 * Formats a number as a currency string with comma separators.
 * Example: 10000.00 -> 10,000.00
 */
export function formatPrice(price) {
    if (price === null || price === undefined) return '0.00';
    const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(numericPrice);
}
