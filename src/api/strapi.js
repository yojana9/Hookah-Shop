// src/api/strapi.js
export const API_URL =
  import.meta?.env?.VITE_STRAPI_URL?.replace(/\/$/, "") || "http://localhost:1337";

export const mediaUrl = (u) => {
  if (!u) return "";
  // If Strapi gives a relative path (/uploads/....), prefix with API_URL
  return u.startsWith("http") ? u : `${API_URL}${u}`;
};

// Generic fetch helper
async function fetchJSON(path) {
  const url = path.startsWith("http") ? path : `${API_URL}${path}`;
  const res = await fetch(url);
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Strapi error ${res.status}: ${txt || res.statusText}`);
  }
  return res.json();
}

/**
 * Pick the best available URL from a Strapi media object:
 *  - image.url
 *  - image.formats.large.url
 *  - image.formats.medium.url
 *  - image.formats.small.url
 *  - image.formats.thumbnail.url
 */
function pickImageUrl(img) {
  if (!img || typeof img !== "object") return "";
  const tryUrl =
    img.url ||
    img.formats?.large?.url ||
    img.formats?.medium?.url ||
    img.formats?.small?.url ||
    img.formats?.thumbnail?.url ||
    "";
  return tryUrl ? mediaUrl(tryUrl) : "";
}

/**
 * Normalize a product record from your API shape (flattened attributes).
 * Adds: imageUrl (string), imagesUrls (array) just in case you have a list later.
 */
function normalizeProduct(a = {}) {
  // Handle possible variants of where image data might live
  const rawSingle =
    a.image?.data?.attributes || // classic v4 nested response
    a.image ||                   // your current flattened object
    null;

  const rawFromArray =
    Array.isArray(a.images?.data)
      ? a.images.data.map((n) => n?.attributes).filter(Boolean)
      : Array.isArray(a.images)
      ? a.images
      : [];

  const firstArrayImage = rawFromArray.length ? rawFromArray[0] : null;

  const imageUrl =
    pickImageUrl(rawSingle) ||
    pickImageUrl(firstArrayImage) ||
    (typeof a.imageUrl === "string" ? mediaUrl(a.imageUrl) : "");

  return {
    id: a.id,
    slug: a.slug || a.id,
    title: a.title || "Untitled",
    price: typeof a.price === "number" ? a.price : null,
    mrp: typeof a.mrp === "number" ? a.mrp : null,
    rating: typeof a.rating === "number" ? a.rating : 0,
    description: a.description,
    stock: !!a.stock,
    colors: a.colors,
    // normalized urls
    imageUrl,
    imagesUrls: rawFromArray.map(pickImageUrl).filter(Boolean),
    // keep original fields too
    ...a,
  };
}

/* ----------------- Public API ----------------- */

export async function fetchProducts(query = "populate=*&sort=createdAt:desc") {
  const qs =
    typeof query === "string"
      ? query
      : new URLSearchParams(query).toString();

  const data = await fetchJSON(`/api/products?${qs}`);
  const rows = Array.isArray(data?.data) ? data.data.map((d) => d) : data?.data || data || [];
  return rows.map(normalizeProduct);
}

export async function fetchProductById(slugOrId, query = { populate: "*" }) {
  const qs =
    typeof query === "string"
      ? query
      : new URLSearchParams(query).toString();

  const isNumeric = /^\d+$/.test(String(slugOrId));
  const path = isNumeric
    ? `/api/products/${slugOrId}?${qs}`
    : `/api/products?filters[slug][$eq]=${encodeURIComponent(slugOrId)}&${qs}`;

  const json = await fetchJSON(path);
  const node = isNumeric ? json?.data : json?.data?.[0] || json?.data?.[0]?.attributes || null;

  if (!node) throw new Error("Product not found");
  // Your API looks flattened already; if it’s the classic v4 shape, lift attributes
  const flat = node.attributes ? { id: node.id, ...node.attributes } : node;
  return normalizeProduct(flat);
}
