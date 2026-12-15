# costco-mx-price-lookup

Fetch the current price of a product from [Costco Mexico](https://www.costco.com.mx).

## Requirements

- Node 26+
- pnpm 12+

## Usage

Install the package:

```bash
pnpm add "github:alebelcor/costco-mx-price-lookup" --allow-build="costco-mx-price-lookup@git+https://github.com/alebelcor/costco-mx-price-lookup.git"
```

Use the package:

```typescript
import { getProductPrice } from "costco-mx-price-lookup";

const price = await getProductPrice(
  // https://costco.com.mx/p/669234
  "669234",

  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
);

console.log(price); // 419
```

Both inputs must be non-empty strings. `getProductPrice` sends the user agent with the request.

The function returns the numeric `price.value` member of the product response.

Failures throw an `Error` when:

- An input is empty or whitespace only
- The API responds with a non-2xx status (includes the HTTP status and API error message when available)
- The response body is not valid JSON
- The response has no finite numeric `price.value`

## Development

```bash
pnpm dev   # for development
pnpm build # for production build
pnpm lint  # for linting
pnpm test  # for testing

# Opt-in live check against costco.com.mx
COSTCO_LIVE_TEST=1 pnpm exec vp test run test/live.test.ts
```

Set `COSTCO_LIVE_TEST=1` to enable the live tests; `COSTCO_USER_AGENT` overrides the default user agent.
