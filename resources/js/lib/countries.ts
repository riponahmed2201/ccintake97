// ISO 3166-1 alpha-2 codes; the English names come from the browser.
const CODES = (
    'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ ' +
    'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK ' +
    'FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS ' +
    'IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ' +
    'ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL ' +
    'PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC ' +
    'TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

const names = new Intl.DisplayNames(['en'], { type: 'region' });

export const COUNTRIES = [
    ...CODES.map((value) => ({ value, label: names.of(value) ?? value })).sort(
        (a, b) => a.label.localeCompare(b.label),
    ),
    { value: 'OT', label: 'Other' },
];

/** Short forms people commonly type. */
export const COUNTRY_ALIASES: Record<string, string> = {
    usa: 'US',
    america: 'US',
    uk: 'GB',
    england: 'GB',
    uae: 'AE',
    dubai: 'AE',
    ksa: 'SA',
};

export function countryName(code?: string | null): string | undefined {
    if (!code) return undefined;

    return COUNTRIES.find((c) => c.value === code)?.label ?? code;
}
