
// This is a simplified version for demonstration.
// A production app might use a more robust library.

const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];

function convert_hundreds(n: number): string {
    if (n > 99) {
        return ones[Math.floor(n / 100)] + ' hundred ' + convert_tens(n % 100);
    }
    return convert_tens(n);
}

function convert_tens(n: number): string {
    if (n < 10) return ones[n];
    if (n >= 10 && n < 20) return teens[n - 10];
    return tens[Math.floor(n / 10)] + ' ' + ones[n % 10];
}

export function numberToWords(num: number): string {
    if (num === 0) return 'zero';
    if (num < 0) return 'minus ' + numberToWords(Math.abs(num));

    let words = '';
    const integerPart = Math.floor(num);
    const decimalPart = Math.round((num - integerPart) * 100);

    if (integerPart >= 10000000) {
        words += convert_hundreds(Math.floor(integerPart / 10000000)) + ' crore ';
    }
    if (integerPart >= 100000) {
        words += convert_hundreds(Math.floor(integerPart / 100000) % 100) + ' lakh ';
    }
    if (integerPart >= 1000) {
        words += convert_hundreds(Math.floor(integerPart / 1000) % 100) + ' thousand ';
    }
    if (integerPart >= 1) {
        words += convert_hundreds(integerPart % 1000);
    }

    let result = words.trim().replace(/\s+/g, ' ') + ' rupees';

    if (decimalPart > 0) {
        result += ' and ' + convert_tens(decimalPart) + ' paise';
    }

    // Capitalize first letter
    return result.charAt(0).toUpperCase() + result.slice(1);
}
