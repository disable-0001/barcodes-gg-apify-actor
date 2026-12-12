# Sneaker Resale Price API (StockX, Alias)

This Actor returns resale prices per size for sneakers and streetwear. The data comes from the [barcodes.gg price API](https://barcodes.gg/sneaker-price-api). Reactive Systems SL runs barcodes.gg.

## Input

- `apiToken`: a barcodes.gg token with the `prices` ability. The free trial gives 100 calls in 7 days, with no payment method. Paid access starts at EUR 49 per month (Standard).
- `styleCodes`: style codes, for example `DD1391-100`.
- `barcodes`: the UPC, EAN or GTIN of one size.
- `sites`: `all`, `stockx` or `alias`.
- `currency`: currency of StockX prices (EUR by default). Alias prices are in USD.

## Output

One dataset row for each size and marketplace row. StockX rows have `price` (lowest ask), `bid` and `sales`. Alias rows have `ask`, `bid` and `lastSale`. `asOf` is the time of each price.

Each answered style code or barcode uses one call of your barcodes.gg plan.

## Docs

- [Resale prices documentation](https://barcodes.gg/guide/docs/api-instructions/resale-prices/)
- [OpenAPI specification](https://barcodes.gg/openapi.json)
