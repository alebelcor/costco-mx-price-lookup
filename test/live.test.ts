import { describe, expect, it } from "vite-plus/test";

import { getProductPrice } from "../src/index.ts";

const LIVE = process.env.COSTCO_LIVE_TEST === "1";
const USER_AGENT =
  process.env.COSTCO_USER_AGENT ??
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

describe("getProductPrice against the live Costco Mexico API", () => {
  it.skipIf(!LIVE)("returns a finite positive price for a known product", async () => {
    const price = await getProductPrice("669234", USER_AGENT);

    expect(Number.isFinite(price)).toBe(true);
    expect(price).toBeGreaterThan(0);
  });

  it.skipIf(!LIVE)("throws the API error message for an unknown product", async () => {
    await expect(getProductPrice("000000", USER_AGENT)).rejects.toThrow(
      "Costco API request failed (404): Product with code 000000 not found!",
    );
  });
});
