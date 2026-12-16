import { load } from 'cheerio';

import { errors } from '../shared-with-ui/errors.js';
import { minTickersCount } from './config.js';

// WIG140 can temporarily have fewer than 140 companies, so the exact count is not required.
// A much shorter list means that the page has changed or wasn't loaded properly.
export function parseWig140Symbols(html: string) {
  const $ = load(html);

  const symbols: string[] = [];
  $('tr[data-blink-soid]').each((_i, row) => {
    const text = $(row).find('td').first().text().trim();
    const match = text.match(/^([A-Z0-9]{3})/);
    if (match) symbols.push(match[1]);
  });

  if (symbols.length < minTickersCount) throw new Error(errors.cantGetWig140);

  return symbols;
}

interface QuoteNames {
  symbol: string;
  longName?: string;
  shortName?: string;
}

// For most GPW companies Yahoo returns shortName like "1AT C.XWAR PLN", so longName comes first.
export function getCompanyName({ symbol, longName, shortName }: QuoteNames) {
  return longName || shortName || symbol.slice(0, 3);
}