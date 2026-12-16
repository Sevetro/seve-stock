import { describe, expect, it } from 'vitest';

import { getCompanyName, parseWig140Symbols } from '../../src/electron/stock-data/tickers.utils.js';
import { errors } from '../../src/electron/shared-with-ui/errors.js';

function wig140Page(count: number) {
    const rows = Array.from({ length: count }, (_, i) => (
        `<tr data-blink-soid="${i}"><td><a>${String(i + 100)} (COMPANY${i})</a></td><td>1.00</td></tr>`
    ));
    return `<table><tr><th>Profil</th></tr>${rows.join('')}</table>`;
}

describe('company name', () => {
    it('prefers the long name over a technical short name', () => {
        expect(getCompanyName({ symbol: '1AT.WA', longName: 'Atal S.A.', shortName: '1AT C.XWAR PLN' }))
            .toBe('Atal S.A.');
    });

    it('falls back to the short name and then to the ticker', () => {
        expect(getCompanyName({ symbol: 'ALE.WA', shortName: 'ALLEGRO.EU SA' })).toBe('ALLEGRO.EU SA');
        expect(getCompanyName({ symbol: 'ALE.WA' })).toBe('ALE');
    });
});

describe('WIG140 page parsing', () => {
    it('reads the symbols from a complete list', () => {
        const symbols = parseWig140Symbols(wig140Page(140));

        expect(symbols).toHaveLength(140);
        expect(symbols[0]).toBe('100');
    });

    it('accepts a list with fewer than 140 companies', () => {
        expect(parseWig140Symbols(wig140Page(138))).toHaveLength(138);
    });

    it('rejects a list that is too short to be valid', () => {
        expect(() => parseWig140Symbols(wig140Page(20))).toThrow(errors.cantGetWig140);
    });

    it('rejects a page without the companies table', () => {
        expect(() => parseWig140Symbols('<html><body>Error</body></html>')).toThrow(errors.cantGetWig140);
    });
});