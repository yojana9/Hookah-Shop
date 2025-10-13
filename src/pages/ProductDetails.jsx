// src/pages/ProductDetails.jsx (or ProductDetail.jsx)
import React, { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import { mediaUrl, fetchProductById } from "@/api/strapi";

export default function ProductDetail() {
  const { slugOrId, id } = useParams();
  const key = slugOrId ?? id;

  const [item, setItem] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    const ctrl = new AbortController();

    (async () => {
      try {
        setLoading(true);
        setErr("");
        const product = await fetchProductById(key, { populate: "*" });
        if (!alive.current || ctrl.signal.aborted) return;
        setItem(product);
        console.log("[Detail] final image URL:", mediaUrl(product.imageUrl || ""));
      } catch (e) {
        if (e.name !== "AbortError" && alive.current) {
          console.error("[ProductDetail] error:", e);
          setErr(e.message || "Failed to load product");
        }
      } finally {
        if (alive.current) setLoading(false);
      }
    })();

    return () => {
      alive.current = false;
      ctrl.abort();
    };
  }, [key]);

  const imgBoxCls =
    "aspect-[1/1] w-full max-w-[360px] min-w-[260px] min-h-[260px] " +
    "mx-auto rounded-[20px] border border-gray-200 bg-white p-4 " +
    "flex items-center justify-center";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1 max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link to="/product" className="text-sm text-gray-500 hover:underline">
          ← Back to products
        </Link>

        {loading && (
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <div className={imgBoxCls}>
              <div className="w-full h-full rounded-lg bg-gray-100 animate-pulse" />
            </div>
            <div className="space-y-3">
              <div className="h-6 w-1/2 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-1/3 bg-gray-200 rounded animate-pulse" />
              <div className="h-5 w-1/4 bg-gray-200 rounded animate-pulse" />
              <div className="h-24 w-full bg-gray-100 rounded animate-pulse" />
            </div>
          </div>
        )}

        {!loading && err && (
          <p className="py-10 text-center text-red-600">{err}</p>
        )}

        {!loading && !err && item && (
          <div className="grid lg:grid-cols-2 gap-8 mt-6">
            <div className={imgBoxCls}>
              <img
                src={mediaUrl(item.imageUrl) || "/h2.png"}
                alt={item.title || "Product image"}
                width={640}
                height={640}
                className="w-full h-full object-contain select-none"
                loading="eager"
                onError={(e) => (e.currentTarget.src = "/placeholder.png")}
              />
            </div>

            <div>
              <h1 className="text-2xl font-semibold">{item.title || "Untitled"}</h1>
              {item.category && (
                <div className="mt-2 text-sm text-gray-500">{item.category}</div>
              )}
              <div className="mt-4 text-xl font-semibold">
                NPR{" "}
                {new Intl.NumberFormat("en-NP", {
                  maximumFractionDigits: 0,
                }).format(item.price ?? 0)}
              </div>
              {item.description && (
                <p className="mt-4 text-gray-700 leading-6">{item.description}</p>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
