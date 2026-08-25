import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs) => twMerge(clsx(inputs));

/**
 * Decodes HTML entities (e.g., &#038; -> &) returned by WordPress APIs.
 */
export function decodeHtml(html) {
  if (!html) return '';
  // Only run in browser
  if (typeof document === 'undefined') return html;
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

/**
 * Formats a raw WooCommerce price string using the provided prices object
 * @param {string|number} rawAmount - The raw amount string (e.g. "84900")
 * @param {object} pricesData - The `prices` object from WooCommerce containing currency info
 * @returns {string} - Formatted string (e.g. "$849.00")
 */
export function formatPrice(rawAmount, pricesData) {
  if (rawAmount == null || !pricesData) return '';
  
  const minorUnit = pricesData.currency_minor_unit ?? 2;
  const decimalSeparator = pricesData.currency_decimal_separator || '.';
  const thousandSeparator = pricesData.currency_thousand_separator || ',';
  const prefix = decodeHtml(pricesData.currency_prefix || '');
  const suffix = decodeHtml(pricesData.currency_suffix || '');
  
  // Calculate numeric value
  const numericValue = parseInt(rawAmount, 10) / Math.pow(10, minorUnit);
  
  // Split into integer and fractional parts
  const parts = numericValue.toFixed(minorUnit).split('.');
  let integerPart = parts[0];
  const fractionalPart = parts.length > 1 ? parts[1] : '';
  
  // Apply thousand separator
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSeparator);
  
  // Recombine
  let formattedNumber = integerPart;
  if (minorUnit > 0 && fractionalPart) {
    formattedNumber += decimalSeparator + fractionalPart;
  }
  
  return `${prefix}${formattedNumber}${suffix}`.trim();
}
