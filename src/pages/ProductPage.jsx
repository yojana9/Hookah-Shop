import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import HeroBanner from "@/components/organisms/HeroBanner";
import Header from "@/components/atoms/header";
import { fetchProducts, mediaUrl } from "@/api/strapi";

export default function ProductPage() {
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Explore all Products", href: "/product" },
  ];

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const getImg = (image) => {
    if (!image) return "";
    if (image.url) return mediaUrl(image.url);
    if (image.formats?.thumbnail?.url) return mediaUrl(image.formats.thumbnail.url);
    if (Array.isArray(image)) {
      const u = image[0]?.url || image[0]?.formats?.thumbnail?.url || "";
      return mediaUrl(u || "");
    }
    if (image.data) {
      const node = Array.isArray(image.data) ? image.data[0] : image.data;
      const u =
        node?.attributes?.url ||
        node?.url ||
        node?.attributes?.formats?.thumbnail?.url ||
        "";
      return mediaUrl(u || "");
    }
    return "";
  };

  useEffect(() => {
    (async () => {
      try {
        const data = await fetchProducts("populate=*&sort=createdAt:desc&pagination[limit]=24");
        setItems(Array.isArray(data) ? data : []);
      } catch (e) {
        setErr(e.message || "Failed to load products");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const Stars = ({ rating = 4.3 }) => {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;

    const FullStar = () => (
      <svg viewBox="0 0 20 20" className="h-[14px] w-[14px] text-yellow-500">
        <path d="M10 15.27l-5.18 3.04 1.64-5.64L1.82 8.9l5.9-.5L10 3l2.28 5.4 5.9.5-4.64 3.77 1.64 5.64z" fill="currentColor"/>
      </svg>
    );
    const HalfStar = () => (
      <svg viewBox="0 0 20 20" className="h-[14px] w-[14px] text-yellow-500">
        <defs>
          <linearGradient id="halfGrad">
            <stop offset="50%" stopColor="currentColor" />
            <stop offset="50%" stopColor="transparent" />
          </linearGradient>
        </defs>
        <path d="M10 15.27l-5.18 3.04 1.64-5.64L1.82 8.9l5.9-.5L10 3l2.28 5.4 5.9.5-4.64 3.77 1.64 5.64z" fill="url(#halfGrad)" stroke="currentColor" strokeWidth="0.5"/>
      </svg>
    );
    const EmptyStar = () => (
      <svg viewBox="0 0 20 20" className="h-[14px] w-[14px] text-gray-300">
        <path d="M10 15.27l-5.18 3.04 1.64-5.64L1.82 8.9l5.9-.5L10 3l2.28 5.4 5.9.5-4.64 3.77 1.64 5.64z" fill="currentColor"/>
      </svg>
    );

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: full }).map((_, i) => <FullStar key={`f${i}`} />)}
        {half === 1 && <HalfStar />}
        {Array.from({ length: empty }).map((_, i) => <EmptyStar key={`e${i}`} />)}
      </div>
    );
  };

  const formatNPR = (value) =>
    typeof value === "number"
      ? new Intl.NumberFormat("en-NP", { style: "currency", currency: "NPR", maximumFractionDigits: 0 }).format(value)
      : "NPR -";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <HeroBanner title="ALL PRODUCTS" image="/Banner.jpg?v=2" breadcrumbItems={breadcrumbItems} />

        <section className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-6 flex items-center justify-between">
            {/* ⬇️ Replaced plain h2 with Header component */}
            <Header
              text="ALL HOOKAH PRODUCTS"
              size="medium"
              className="!mb-0"
            />
            <span className="text-xs text-gray-500">
              {loading ? "Loading…" : `items: ${items.length}`}
            </span>
          </div>

          {loading && <p className="py-10 text-center">Loading products…</p>}
          {err && <p className="py-10 text-center text-red-600">{err}</p>}

          {!loading && !err && (items.length === 0 ? (
            <p className="py-10 text-center text-gray-500">No products found.</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((p) => {
                if (!p) return null;
                const id = p.slug;
                const title = p.title ?? "Untitled";
                const price = p.price ?? null;
                const rating = typeof p.rating === "number" ? p.rating : 4.3;
                const img = getImg(p.image);

                return (
                  <Link to={`/product/${id}`} key={id} className="bg-transparent block">
                    <div className="relative">
                      <div className="aspect-[1/1] w-full rounded-[20px] border border-gray-200 bg-white p-4">
                        <img
                          src={img || "/placeholder.png"}
                          alt={title}
                          className="h-full w-full object-contain"
                          loading="lazy"
                          onError={(e) => (e.currentTarget.src = "/placeholder.png")}
                        />
                      </div>
                      <span className="sr-only">Open {title}</span>
                    </div>

                    <h3 className="mt-4 text-[22px] leading-6 font-semibold text-gray-900">
                      {title}
                    </h3>

                    <div className="mt-2 flex items-center gap-2">
                      <Stars rating={rating} />
                      <span className="text-sm text-gray-600">{rating.toFixed(1)}/5</span>
                    </div>

                    <div className="mt-4 text-lg font-semibold text-gray-900">
                      {formatNPR(price)}
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
