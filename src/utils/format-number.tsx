// import { formatNumberLocale } from 'src/locales';
import { SvgColor } from '../components/svg-color';
import React from 'react';

// ----------------------------------------------------------------------

/*
 * Locales code
 * https://gist.github.com/raushankrjha/d1c7e35cf87e69aa8b4208a8171a8416
 */

export type InputNumberValue = string | number | null | undefined;

type Options = Intl.NumberFormatOptions;

const DEFAULT_LOCALE = { code: 'en-AE', currency: 'AED' };

function processInput(inputValue: InputNumberValue): number | null {
  if (inputValue == null || Number.isNaN(inputValue)) return null;
  return Number(inputValue);
}

// ----------------------------------------------------------------------

export function fNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm;
}

// ----------------------------------------------------------------------

export function fCurrency(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'currency',
    currency: locale.currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm;
}

// ----------------------------------------------------------------------

export function fPercent(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    style: 'percent',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
    ...options,
  }).format(number / 100);

  return fm;
}

// ----------------------------------------------------------------------

export function fShortenNumber(inputValue: InputNumberValue, options?: Options) {
  const locale = DEFAULT_LOCALE;

  const number = processInput(inputValue);
  if (number === null) return '';

  const fm = new Intl.NumberFormat(locale.code, {
    notation: 'compact',
    maximumFractionDigits: 2,
    ...options,
  }).format(number);

  return fm.replace(/[A-Z]/g, (match) => match.toLowerCase());
}

// ----------------------------------------------------------------------

export function fData(inputValue: InputNumberValue) {
  const number = processInput(inputValue);
  if (number === null || number === 0) return '0 bytes';

  const units = ['bytes', 'Kb', 'Mb', 'Gb', 'Tb', 'Pb', 'Eb', 'Zb', 'Yb'];
  const decimal = 2;
  const baseValue = 1024;

  const index = Math.floor(Math.log(number) / Math.log(baseValue));
  const fm = `${parseFloat((number / baseValue ** index).toFixed(decimal))} ${units[index]}`;

  return fm;
}

/**
 * Format currency with UAE Dirham SVG symbol instead of AED text.
 * @param useImg If true, uses <img> for the Dirham symbol (for PDF export compatibility). Default: false (uses SvgColor)
 * Usage: <>{fCurrency(value, undefined, true)}</>
 */
export function fCurrencyWithLogo(inputValue: InputNumberValue, options?: Options, useImg: boolean = true): React.ReactNode | string {
  const locale = DEFAULT_LOCALE;
  const number = processInput(inputValue);
  if (number === null) return '';
  const fm = new Intl.NumberFormat(locale.code, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  }).format(number);
  if (typeof window !== 'undefined') {
    if (useImg) {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center' }}>
          <img src="/logo/UAE_Dirham_Symbol.svg" alt="AED" style={{ width: 30, height: 30, verticalAlign: 'middle', marginRight: 6, paddingRight: 4 }} />
          {fm}
        </span>
      );
    } else {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center' }}>
          {React.createElement(SvgColor, {
            src: '/logo/UAE_Dirham_Symbol.svg',
            sx: { width: 25, height: 25, verticalAlign: 'middle', marginRight: 4 }
          })}
          {fm}
        </span>
      );
    }
  }
  // Fallback for SSR or non-React usage
  return `د.إ ${fm}`;
}
