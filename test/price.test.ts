import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { getProductPrice } from "../src/index";

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36";

describe("getProductPrice", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("rejects an empty store item code", async () => {
    const fetchStub = vi.fn();
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("", USER_AGENT)).rejects.toThrow(
      "storeItemCode must be a non-empty string",
    );
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("rejects an empty user agent", async () => {
    const fetchStub = vi.fn();
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("669234", "")).rejects.toThrow(
      "userAgent must be a non-empty string",
    );
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("fetches the product with the user agent and returns its price value", async () => {
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ price: { value: 419 } }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("669234", USER_AGENT)).resolves.toBe(419);

    expect(fetchStub).toHaveBeenCalledTimes(1);
    const [url, init] = fetchStub.mock.calls[0]!;
    expect(url).toBe(
      "https://www.costco.com.mx/rest/v2/mexico/products/669234/?fields=BASIC&lang=es_MX&curr=MXN",
    );
    expect(new Headers(init?.headers).get("User-Agent")).toBe(USER_AGENT);
  });

  it("throws a descriptive error when the API responds with an error status", async () => {
    const fetchStub = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          errors: [
            { message: "Product with code 000000 not found!", type: "UnknownIdentifierError" },
          ],
        }),
        { status: 404, statusText: "Not Found", headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("000000", USER_AGENT)).rejects.toThrow(
      "Costco API request failed (404 Not Found): Product with code 000000 not found!",
    );
  });

  it("throws a descriptive error when an error response has no API error message", async () => {
    const fetchStub = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response("not json", { status: 503, statusText: "Service Unavailable" }),
      );
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("669234", USER_AGENT)).rejects.toThrow(
      "Costco API request failed (503 Service Unavailable)",
    );
  });

  it("throws a descriptive error when the response is not valid JSON", async () => {
    const fetchStub = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response("<html>maintenance</html>", { status: 200, statusText: "OK" }),
      );
    vi.stubGlobal("fetch", fetchStub);

    await expect(getProductPrice("669234", USER_AGENT)).rejects.toThrow(
      "Costco API response is not valid JSON",
    );
  });

  it("throws when the response does not contain a finite numeric price value", async () => {
    const invalidPayloads = [
      "{}",
      '{"price":null}',
      '{"price":{}}',
      '{"price":{"value":"419.00"}}',
      '{"price":{"value":1e999}}',
    ];

    for (const payload of invalidPayloads) {
      const fetchStub = vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response(payload, { status: 200 }));
      vi.stubGlobal("fetch", fetchStub);

      await expect(getProductPrice("669234", USER_AGENT)).rejects.toThrow(
        "Costco API response did not contain a finite numeric price value",
      );
    }
  });

  it("encodes the store item code as a single URL path segment", async () => {
    const fetchStub = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ price: { value: 419 } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchStub);

    await getProductPrice("66/92?x=1", USER_AGENT);

    const [url] = fetchStub.mock.calls[0]!;
    expect(url).toBe(
      "https://www.costco.com.mx/rest/v2/mexico/products/66%2F92%3Fx%3D1/?fields=BASIC&lang=es_MX&curr=MXN",
    );
  });
});
