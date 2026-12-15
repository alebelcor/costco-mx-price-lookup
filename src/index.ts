const PRODUCTS_URL = "https://www.costco.com.mx/rest/v2/mexico/products";

export async function getProductPrice(storeItemCode: string, userAgent: string): Promise<number> {
  if (storeItemCode.trim() === "") {
    throw new Error("storeItemCode must be a non-empty string");
  }
  if (userAgent.trim() === "") {
    throw new Error("userAgent must be a non-empty string");
  }

  const url = `${PRODUCTS_URL}/${encodeURIComponent(storeItemCode)}/?fields=BASIC&lang=es_MX&curr=MXN`;
  const response = await fetch(url, {
    headers: { "User-Agent": userAgent },
  });

  if (!response.ok) {
    const status = `${response.status} ${response.statusText}`.trim();
    const detail = await readApiErrorMessage(response);
    throw new Error(
      detail === undefined
        ? `Costco API request failed (${status})`
        : `Costco API request failed (${status}): ${detail}`,
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("Costco API response is not valid JSON");
  }

  const price = isRecord(body) && isRecord(body.price) ? body.price.value : undefined;
  if (typeof price !== "number" || !Number.isFinite(price)) {
    throw new Error("Costco API response did not contain a finite numeric price value");
  }

  return price;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readApiErrorMessage(response: Response): Promise<string | undefined> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return undefined;
  }

  const firstError = isRecord(body) && Array.isArray(body.errors) ? body.errors[0] : undefined;
  return isRecord(firstError) && typeof firstError.message === "string"
    ? firstError.message
    : undefined;
}
