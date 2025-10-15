// src/api/strapi.js

// Base API URL (remove trailing slash)
const BASE = (import.meta.env.VITE_API_URL || "http://localhost:1337").replace(/\/+$/, "");

// ---------- URL helpers ----------

// Turn relative file paths into absolute URLs
export function mediaUrl(u) {
  if (!u) return "/placeholder.png";
  // already absolute (http/https), data URI, or blob
  if (/^(https?:)?\/\//i.test(u) || /^data:/i.test(u) || /^blob:/i.test(u)) return u;
  return `${BASE}${u.startsWith("/") ? "" : "/"}${u}`;
}

// ---------- Image resolution (v4 + v5) ----------

/** Resolve ONE image-like value to a (possibly relative) URL string */
function resolveImg(img) {
  if (!img) return "";

  // direct string (already a URL or relative path)
  if (typeof img === "string") return img;

  // v5 flat or legacy media object with url/formats
  if (img.url || img.formats) {
    return img.url || img.formats?.thumbnail?.url || "";
  }

  // v4: single media { data: { attributes: { url, formats } } }
  if (img.data && !Array.isArray(img.data)) {
    const a = img.data.attributes || {};
    return a.url || a.formats?.thumbnail?.url || img.data.url || "";
  }

  // v4: repeatable media { data: [ ... ] }
  if (Array.isArray(img.data)) {
    const first = img.data[0];
    const a = first?.attributes || {};
    return a.url || a.formats?.thumbnail?.url || first?.url || "";
  }

  return "";
}

/** Collect ALL absolute image URLs from common media fields */
function resolveAllImages(attr = {}) {
  const urls = new Set();

  const candidates = [attr.image, attr.cover, attr.thumbnail, attr.gallery, attr.images];

  for (const c of candidates) {
    if (!c) continue;

    // v5: gallery could be an array of media objects or strings
    if (Array.isArray(c)) {
      for (const it of c) {
        const u = resolveImg(it);
        if (u) urls.add(mediaUrl(u));
      }
      continue;
    }

    // v4: repeatable media { data: [ ... ] }
    if (Array.isArray(c?.data)) {
      for (const it of c.data) {
        const a = it?.attributes || {};
        const u = a.url || a.formats?.thumbnail?.url || it?.url || "";
        if (u) urls.add(mediaUrl(u));
      }
      continue;
    }

    // single media (v4 or v5)
    const u = resolveImg(c);
    if (u) urls.add(mediaUrl(u));
  }

  return [...urls];
}

// ---------- Misc parsing helpers ----------

function toNumber(n, fallback = 0) {
  const x = Number(n);
  return Number.isFinite(x) ? x : fallback;
}

// Strapi rich text can be: string OR blocks (v4) OR other shapes.
// This grabs the first text-ish bit if present.
function parseDescription(desc) {
  if (!desc) return "";
  if (typeof desc === "string") return desc;

  // Common v4 "blocks" structure: [{ type, children: [{ text }] }]
  if (Array.isArray(desc)) {
    const first = desc[0];
    if (first?.children && Array.isArray(first.children)) {
      const t = first.children.find((c) => typeof c?.text === "string")?.text;
      if (t) return t;
    }
  }

  // Anything else – best effort toString
  try {
    return String(desc ?? "");
  } catch {
    return "";
  }
}

// ---------- API calls ----------

export async function fetchProducts(
  query = "populate=*&sort=createdAt:desc&pagination[limit]=24"
) {
  const url = `${BASE}/api/products?${query}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`HTTP ${res.status} → ${txt}`);
  }

  const { data } = await res.json();
  return Array.isArray(data) ? data : [];
}

// Fetch single product by id or slug (supports Strapi v4 & v5 shapes)
export async function fetchProductById(idOrSlug, { populate = "*" } = {}) {
  if (!idOrSlug) throw new Error("Missing product identifier");

  const isNumeric = /^\d+$/.test(String(idOrSlug).trim());
  const filterValue = encodeURIComponent(String(idOrSlug).trim());
  const query = isNumeric
    ? `filters[id][$eq]=${filterValue}&populate=${encodeURIComponent(populate)}`
    : `filters[slug][$eq]=${filterValue}&populate=${encodeURIComponent(populate)}`;

  const finalUrl = `${BASE}/api/products?${query}`;
  console.log("[Strapi] Fetching:", finalUrl);

  const res = await fetch(finalUrl, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);

  const { data } = await res.json();
  if (!data?.length) throw new Error("Product not found");

  const row = data[0];

  // v4 uses row.attributes; v5 returns flat fields directly on row
  const attr = (row && (row.attributes || row)) || {};

  // Images (absolute)
  const images = resolveAllImages(attr);
  let imageUrl =
    images[0] ||
    mediaUrl(
      resolveImg(attr.image) ||
        resolveImg(attr.gallery) ||
        resolveImg(attr.cover) ||
        resolveImg(attr.thumbnail) ||
        ""
    );

  // Extra fallback if v5 flat media stored directly with url
  if (!imageUrl && attr?.image?.url) imageUrl = mediaUrl(attr.image.url);

  // Description
  const description = parseDescription(attr.description);

  // Map/normalize product
  const mapped = {
    id: row.id,
    slug: attr.slug || "",
    title: attr.title || "",
    price: toNumber(attr.price, 0),
    mrp: toNumber(attr.mrp, 0),
    description,
    category: attr.category || "",
    colors: attr.colors || "",
    stock: typeof attr.stock === "boolean" ? attr.stock : Boolean(attr.stock),
    rating: toNumber(attr.rating, 0),
    imageUrl,
    images, // array of absolute URLs
    raw: attr, // useful while debugging
  };

  console.log("Mapped product →", mapped);
  return mapped;
}
