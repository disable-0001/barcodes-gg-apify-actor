import { Actor, log } from 'apify';

const BASE = 'https://barcodes.gg/api/v2/prices';

// One dataset row per size per marketplace row.
export function rows(query, r) {
    return r.sites.flatMap((s) => (s.sizes ?? []).map((z) => ({
        query, styleCode: r.style_code, site: s.site, market: s.market ?? null, region: s.region ?? null,
        consign: s.is_consign, currency: s.currency, size: z.size, us: z.us, eu: z.eu, uk: z.uk,
        price: z.price ?? null, ask: z.ask ?? null, bid: z.bid ?? null, lastSale: z.last_sale ?? null,
        sales: z.sales ?? null, asOf: z.as_of,
    })));
}

await Actor.init();
const { apiToken, styleCodes = [], barcodes = [], sites = 'all', currency = 'EUR' } = (await Actor.getInput()) ?? {};

if (!apiToken) {
    // Apify test runs have no token. Say so instead of a failed run.
    await Actor.pushData({ notice: 'Set apiToken. Get a free trial token at https://barcodes.gg (100 calls, 7 days).' });
    await Actor.exit('No API token.');
}

const queries = [
    ...styleCodes.map((q) => [q, `${BASE}/${encodeURIComponent(q)}`]),
    ...barcodes.map((q) => [q, `${BASE}/barcode/${encodeURIComponent(q)}`]),
];
let ok = 0;
for (const [query, url] of queries) {
    const res = await fetch(`${url}?${new URLSearchParams({ sites, currency })}`, {
        headers: { Authorization: `Bearer ${apiToken}`, Accept: 'application/json' },
    });
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) await Actor.fail(`API refused the token: ${body.message ?? res.status}`);
    if (!res.ok || body.error !== false) {
        log.warning(`${query}: ${body.message ?? `HTTP ${res.status}`}`);
        continue;
    }
    await Actor.pushData(rows(query, body.results));
    ok += 1;
}
await Actor.exit(`${ok} of ${queries.length} queries returned prices.`);
