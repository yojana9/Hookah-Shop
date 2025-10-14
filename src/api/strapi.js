// src/api/strapi.js

// Base API URL (remove trailing slash)
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:1337").replace(/\/+$/, "");

// Turn relative file paths into absolute URLs
export function mediaUrl(u) {
  if (!u) return "/placeholder.png";
  return /^https?:\/\//i.test(u) ? u : `${BASE}${u.startsWith("/") ? "" : "/"}${u}`;
}

// Resolve various Strapi media formats to a usable URL
function resolveImg(img) {
  if (!img) return "";

  // Case 1: direct URL string
  if (typeof img === "string") return img;

  // Case 2: old format { url, formats }
  if (img.url || img.formats) {
    return img.url || img.formats?.thumbnail?.url || "";
  }

  // Case 3: repeatable media: { data: [ { attributes: { url, formats } } ] }
  if (Array.isArray(img.data)) {
    const first = img.data[0];
    return (
      first?.attributes?.url ||
      first?.attributes?.formats?.thumbnail?.url ||
      first?.url ||
      ""
    );
  }

  // Case 4: single media: { data: { attributes: { url, formats } } }
  if (img.data && !Array.isArray(img.data)) {
    const a = img.data.attributes || {};
    return a.url || a.formats?.thumbnail?.url || img.data.url || "";
  }

  // Fallback
  return "";
}

// Fetch all products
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



export async function fetchProductById(idOrSlug, { populate = "*" } = {}) {
  if (!idOrSlug) throw new Error("Missing product identifier");

  const isNumeric = /^\d+$/.test(String(idOrSlug).trim());
  const url = `${BASE}/api/products`;

  // Encode the filter value explicitly
  const filterValue = encodeURIComponent(String(idOrSlug).trim());
  const query = isNumeric
    ? `filters[id][$eq]=${filterValue}&populate=${encodeURIComponent(populate)}`
    : `filters[slug][$eq]=${filterValue}&populate=${encodeURIComponent(populate)}`;

  const finalUrl = `${url}?${query}`;
  console.log("[Strapi] Fetching:", finalUrl);

  const res = await fetch(finalUrl, { headers: { Accept: "application/json" } });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(`Expected JSON but got ${ct}. Snippet: ${text.slice(0, 120)}`);
  }

  const json = await res.json();
  console.log (json)
  const a = json.data
  


  console.log("this", a)

  // Detect and resolve main image
  const imageUrl =
    resolveImg(a[0].image) ||
    resolveImg(a[0].image) ||
    resolveImg(a[0].gallery) ||
    resolveImg(a[0].cover) ||
    "";
 
  return {
    id: a[0].id,
    slug: a[0].slug,
    title: a[0].title ?? "yojana",
    price: typeof a[0].price === "number" ? a[0].price : null,
    description: a[0].description[0].children[0].text ?? "",
    category: a.category ?? "",
    imageUrl,
  };
}