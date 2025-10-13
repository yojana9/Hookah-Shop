// src/api/strapi.js

// Normalize base once, no trailing slash
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:1337").replace(/\/+$/, "");

// Turn relative file paths into absolute URLs
export function mediaUrl(u) {
  if (!u) return "/placeholder.png";
  return /^https?:\/\//i.test(u) ? u : `${BASE}${u.startsWith("/") ? "" : "/"}${u}`;
}

// Resolve MANY possible Strapi media shapes → single URL string or ""
function resolveImg(img) {
  if (!img) return "";

  // Case: direct URL string
  if (typeof img === "string") return img;

  // Case: legacy { url, formats }
  if (img.url || img.formats) {
    return img.url || img.formats?.thumbnail?.url || "";
  }

  // Case: repeatable media: { data: [ { attributes: { url, formats } } ] }
  if (Array.isArray(img.data)) {
    const first = img.data[0];
    return (
      first?.attributes?.url ||
      first?.attributes?.formats?.thumbnail?.url ||
      first?.url ||
      ""
    );
  }

  // Case: single media: { data: { attributes: { url, formats } } }
  if (img.data && !Array.isArray(img.data)) {
    const a = img.data.attributes || {};
    return a.url || a.formats?.thumbnail?.url || img.data.url || "";
  }

  // Fallback attempt
  return "";
}

// Fetch list (raw Strapi entities)
export async function fetchProducts(query = "populate=*&sort=createdAt:desc&pagination[limit]=24") {
  const url = `${BASE}/api/products?${query}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status} → ${txt}`);
  }
  const { data } = await res.json();
  return Array.isArray(data) ? data : [];
}

// Fetch ONE by id or slug via filters (works on Strapi v5)
export async function fetchProductById(idOrSlug, { populate = "*" } = {}) {
  if (!idOrSlug) throw new Error("Missing product identifier");
  const isNumeric = /^\d+$/.test(String(idOrSlug).trim());
  const url = new URL(`${BASE}/api/products`);
  url.searchParams.set(
    isNumeric ? "filters[id][$eq]" : "filters[slug][$eq]",
    String(idOrSlug).trim()
  );
  url.searchParams.set("populate", populate);

  const res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Expected JSON but got ${ct}. Snippet: ${text.slice(0, 120)}`);
  }

  const json = await res.json();
  const rec = Array.isArray(json.data) ? json.data[0] : null;
  if (!rec) throw new Error("Product not found");

  const a = rec.attributes || {};

  // Try common field names: image (single), images (repeatable), gallery, cover
  const imageUrl =
    resolveImg(a.image) ||
    resolveImg(a.images) ||
    resolveImg(a.gallery) ||
    resolveImg(a.cover) ||
    "";

  return {
    id: rec.id,
    slug: a.slug,
    title: a.title ?? "Untitled",
    price: typeof a.price === "number" ? a.price : null,
    description: a.description ?? "",
    category: a.category ?? "",
    imageUrl, // <- use this in the component
  };
}

export const apiBase = BASE;
