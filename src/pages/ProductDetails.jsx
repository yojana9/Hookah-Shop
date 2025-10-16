
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";

import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import NewsletterBanner from "@/components/organisms/Newsletter";
import ProductCardGallery from "@/components/atoms/card";
import Header from "@/components/atoms/header";

import { mediaUrl, fetchProductById } from "@/api/strapi";
import { useCart } from "@/context/CartProvider"; 


function Stars({ value = 0, className = "" }) {
  const full = Math.round(value);
  return (
    <span
      className={`inline-flex items-center gap-[2px] ${className}`}
      aria-label={`${(value || 0).toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? "text-yellow-500" : "text-gray-300"}>
          ★
        </span>
      ))}
    </span>
  );
}

function parseColors(text) {
  if (!text) return [];
  return text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const [name, hex] = s.split(":").map((x) => x?.trim());
      return { name: name || s, hex: hex || "" };
    });
}

function mapNamedColor(name = "") {
  const m = {
    orange: "#f59e0b",
    purple: "#8B5CF6",
    green: "#10B981",
    blue: "#3B82F6",
    red: "#EF4444",
    pink: "#EC4899",
    black: "#000",
    white: "#fff",
    gray: "#6B7280",
    grey: "#6B7280",
  };
  return m[name.toLowerCase()] || "#9CA3AF";
}


function RatingInput({ value, onChange }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          aria-label={`${s} star`}
          onClick={() => onChange(s)}
          className={`text-xl ${s <= value ? "text-yellow-500" : "text-gray-300"}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

function ReviewForm({ onCancel, onSubmit }) {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [rating, setRating] = React.useState(0);
  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [anon, setAnon] = React.useState(false);
  const [files, setFiles] = React.useState([]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { name, email, rating, title, body, anonymous: anon, files };
    onSubmit?.(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 rounded-2xl border border-gray-200 p-5 max-w-2xl text-left"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-10 px-4 rounded-full border border-gray-300 outline-none focus:ring-2 focus:ring-purple-700"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
          <input
            type="email"
            placeholder="example@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-10 px-4 rounded-full border border-gray-300 outline-none focus:ring-2 focus:ring-purple-700"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-xs font-medium text-gray-600 mb-1">Rating</label>
        <RatingInput value={rating} onChange={setRating} />
      </div>

      <div className="mt-4">
        <label className="block text-xs font-medium text-gray-600 mb-1">Review Title</label>
        <input
          type="text"
          placeholder="Give your review a title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full h-10 px-4 rounded-full border border-gray-300 outline-none focus:ring-2 focus:ring-purple-700"
        />
      </div>

      <div className="mt-4">
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Tell us about your experience
        </label>
        <textarea
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-gray-300 outline-none focus:ring-2 focus:ring-purple-700"
        />
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <label className="inline-flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={anon}
            onChange={(e) => setAnon(e.target.checked)}
            className="rounded border-gray-300"
          />
          Stay Anonymous
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 7a2 2 0 012-2h2l1-1h4l1 1h2a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2V7zm8 2a3 3 0 100 6 3 3 0 000-6z" />
          </svg>
          ADD PHOTOS
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
          />
        </label>

        <div className="sm:ml-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-full border border-gray-300 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-full text-white text-sm font-semibold bg-purple-800 hover:bg-purple-900"
          >
            SUBMIT
          </button>
        </div>
      </div>
    </form>
  );
}


export default function ProductDetail() {
  const { slugOrId } = useParams();
  const { add } = useCart(); 
  const [item, setItem] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const [qty, setQty] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);
  const [activeColor, setActiveColor] = useState("");
  const [tab, setTab] = useState("reviews");
  const [showReviewForm, setShowReviewForm] = useState(false);

  const [justAdded, setJustAdded] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    (async () => {
      try {
        setLoading(true);
        const p = await fetchProductById(slugOrId, { populate: "*" });

        let colors = [];
        if (p.colors) {
          colors = p.colors.includes(":")
            ? parseColors(p.colors)
            : p.colors
                .split(",")
                .map((c) => c.trim())
                .filter(Boolean)
                .map((name) => ({ name, hex: mapNamedColor(name) }));
        }

        let imageUrl = p.imageUrl;
        if (!imageUrl && p.image && typeof p.image === "object") {
          imageUrl = p.image.url || p.image.name || "";
        }

        setItem({
          ...p,
          title: p.title || "Untitled",
          price: Number(p.price ?? 0),
          mrp: Number(p.mrp ?? 0),
          rating: Number(p.rating ?? 0),
          stock: p.stock ?? true, 
          imageUrl: mediaUrl(imageUrl),
          colors,
        });
        setActiveColor(colors[0]?.name || "");
        setActiveThumb(0);
      } catch (e) {
        if (alive.current) setErr(e.message || "Failed to load product");
      } finally {
        if (alive.current) setLoading(false);
      }
    })();
    return () => {
      alive.current = false;
    };
  }, [slugOrId]);

  const thumbs = useMemo(() => {
    if (!item) return [];
    if (Array.isArray(item?.images) && item.images.length) return item.images.filter(Boolean);
    return item?.imageUrl ? [item.imageUrl] : [];
  }, [item]);

  const displayThumbs = useMemo(() => {
    let imgs = thumbs.slice();
    if (!imgs.length && item?.imageUrl) imgs = [item.imageUrl];
    while (imgs.length < 3 && imgs.length > 0) imgs.push(imgs[0]);
    return imgs.slice(0, 3);
  }, [thumbs, item?.imageUrl]);

 
  function handleAddToCart() {
    if (!item) return;
    const payload = {
      productId: item.id,                         
      title: item.title,
      price: Number(item.price || 0),
      image: item.imageUrl || displayThumbs[0] || "",
      color: activeColor || undefined,
    };
    add(payload, Math.max(1, qty));
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse h-6 w-40 bg-gray-200 rounded" />
        </main>
        <Footer />
      </div>
    );
  }

  if (err) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Navbar />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-8">
          <p className="text-red-600">{err}</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!item) return null;

  const hasMrp = item.mrp > item.price;
  const off = hasMrp ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 py-6">
        
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
          <Link to="/" className="hover:text-gray-700">Home</Link>
          <span>›</span>
          <Link to="/shop" className="hover:text-gray-700">Shop</Link>
          <span>›</span>
          <Link to="/shop/new" className="hover:text-gray-700">New</Link>
          <span>›</span>
          <span className="text-gray-900">{item.title}</span>
        </div>

      
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-10">
          
          <div className="flex gap-4">
            <div className="hidden sm:flex flex-col gap-4">
              {(displayThumbs.length ? displayThumbs : [item.imageUrl]).map((t, i) => (
                <button
                  key={i}
                  onClick={() => setActiveThumb(i)}
                  className={`w-[76px] h-[110px] rounded-xl border-2 overflow-hidden bg-white p-2 transition-colors ${
                    activeThumb === i ? "border-purple-800" : "border-gray-200"
                  }`}
                >
                  <img
                    src={t}
                    alt={`thumb-${i}`}
                    className="w-full h-full object-contain"
                    onError={(e) => (e.currentTarget.src = "/placeholder.png")}
                  />
                </button>
              ))}
            </div>
            <div className="flex-1 bg-white flex items-center justify-center min-h-[480px] border border-gray-100 rounded-xl">
              <img
                src={displayThumbs[activeThumb] || item.imageUrl || "/placeholder.png"}
                alt={item.title}
                className="w-full h-full max-h-[520px] object-contain"
                onError={(e) => (e.currentTarget.src = "/placeholder.png")}
              />
            </div>
          </div>

          
          <div>
            <Header text={item.title} size="large" className="mb-2 text-left" />

            <div className="flex items-center gap-2 mb-3">
              <Stars value={item.rating} />
              <span className="text-sm text-gray-900 font-medium">
                {(item.rating || 0).toFixed(1)}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-1">
              <span className="text-2xl font-bold">${item.price}</span>
              {hasMrp && (
                <>
                  <span className="text-gray-400 line-through">${item.mrp}</span>
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    -{off}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-gray-600 mb-6">
              Or 4 interest-free payments of ${(item.price / 4).toFixed(2)} with
            </p>

          
            {item.colors?.length > 0 && (
              <div className="mb-5">
                <div className="text-sm text-gray-900 mb-2">
                  Color: <span className="text-gray-700">{activeColor}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setActiveColor(c.name)}
                      className={`w-6 h-6 rounded-full border-2 ${
                        activeColor === c.name ? "border-gray-900 ring ring-gray-200" : "border-gray-300"
                      }`}
                      style={{ background: c.hex || mapNamedColor(c.name) }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}

          
            <div className="mb-4">
              <div className="text-sm text-gray-900 mb-2">Quantity:</div>
              <div className="inline-flex items-center rounded-full border border-gray-300 overflow-hidden">
                <button
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-50"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="w-10 text-center select-none">{qty}</span>
                <button
                  className="w-8 h-8 flex items-center justify-center hover:bg-gray-50"
                  onClick={() => setQty((q) => q + 1)}
                >
                  +
                </button>
              </div>
            </div>

            
            <div className="mb-5">
              <span className={`text-sm font-medium ${item.stock ? "text-emerald-600" : "text-red-600"}`}>
                {item.stock ? "In stock" : "Out of stock"}
              </span>
            </div>

            
            <div className="flex items-center gap-4 mb-6">
              <button
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium text-white bg-purple-800 hover:bg-purple-900 disabled:opacity-50"
                onClick={handleAddToCart}
                disabled={!item.stock || qty < 1}
                aria-disabled={!item.stock || qty < 1}
              >
                {justAdded ? "ADDED ✅" : "ADD TO CART"}
              </button>

              <button className="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-gray-300 text-sm">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                ADD TO WISHLIST
              </button>
            </div>
          </div>
        </div>

      
        <div className="border-t border-gray-200">
          <div className="flex items-center gap-10 border-b border-gray-200">
            {[
              { key: "description", label: "DESCRIPTION" },
              { key: "specs", label: "SPECS" },
              { key: "reviews", label: "REVIEWS" },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`py-4 text-xs font-semibold tracking-wider relative ${
                  tab === t.key ? "text-purple-800" : "text-gray-500"
                }`}
              >
                {t.label}
                {tab === t.key && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-[2px] bg-purple-800" />
                )}
              </button>
            ))}
          </div>

          <div className="py-8">
            {tab === "description" && (
              <p className="text-sm text-gray-700 leading-relaxed">
                {item.description || "No description provided."}
              </p>
            )}

            {tab === "specs" && <p className="text-sm text-gray-600">No specifications provided.</p>}

            
            {tab === "reviews" && (
              <section className="mx-auto max-w-5xl">
                <div className="grid grid-cols-1 md:grid-cols-[180px_minmax(0,1fr)] gap-6">
                  
                  <div className="hidden md:block" />
                  <div>
                    <div className="flex items-center justify-end gap-2 mb-3">
                      <button className="h-8 px-2 rounded-full border border-gray-300 text-xs flex items-center gap-1">
                        Latest
                        <svg className="w-3.5 h-3.5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      <button
                        onClick={() => setShowReviewForm((v) => !v)}
                        className="inline-flex items-center gap-1.5 h-8 rounded-full border-2 border-purple-800 text-purple-800 px-3 text-xs font-semibold"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        WRITE A REVIEW
                      </button>
                    </div>

                    {showReviewForm && (
                      <div className="w-full max-w-2xl text-[13px]">
                        <ReviewForm
                          onCancel={() => setShowReviewForm(false)}
                          onSubmit={(data) => {
                            console.log("review payload:", data);
                            setShowReviewForm(false);
                          }}
                        />
                      </div>
                    )}
                  </div>

                  
                  <aside>
                    <div className="text-[11px] text-gray-600 mb-1.5">Overall rating</div>
                    <div className="flex items-end gap-1">
                      <div className="text-5xl font-bold leading-none text-gray-900">
                        {(item.rating || 0).toFixed(1)}
                      </div>
                      <div className="text-gray-500 pb-1 text-xs">/5</div>
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      out of {item.reviewCount || 120} reviews
                    </div>
                    <Stars value={item.rating} className="mt-2 text-base" />
                  </aside>

                  <div>
                    <div className="space-y-3 max-w-xl">
                      {[
                        { title: "Like it!", by: "SAMMY R.", rating: 5, verified: true, date: "26/09/2024", country: "United States" },
                        { title: "Khatra!!", by: "Anonymous", rating: 5, verified: true, date: "26/09/2024", country: "United States" },
                        { title: "Khatra!!", by: "Anonymous", rating: 5, verified: true, date: "26/09/2024", country: "United States" },
                      ].map((r, i) => (
                        <article
                          key={i}
                          className="rounded-xl border border-gray-200 bg-white p-4 shadow-[0_1px_0_0_rgba(0,0,0,0.02)]"
                        >
                          <h3 className="text-xs font-semibold mb-0.5 text-purple-800">
                            {r.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-gray-600">
                            <Stars value={r.rating} className="text-sm" />
                            <span className="font-medium text-gray-900">{r.by}</span>
                            {r.verified && (
                              <span className="text-blue-600 font-medium">Verified Buyer</span>
                            )}
                            <span>{r.country}</span>
                            <span>{r.date}</span>
                          </div>
                          <p className="mt-1.5 text-[13px] text-gray-700 leading-snug">
                            Lorem Ipsum Czehdf kfhwoifg
                          </p>
                        </article>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-center">
                      <button className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-purple-800">
                        READ ALL {item.reviewCount || 120} REVIEWS
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>

    
        <section className="mt-10">
          <div className="max-w-7xl mx-auto px-6 lg:px-4 mb-2">
            <Header text="YOU MIGHT ALSO LIKE" size="medium" className="text-left" />
          </div>

        
          <div className="[&_h2]:hidden">
            <ProductCardGallery showButton={false} />
          </div>
        </section>

        
        <section className="mt-10">
          <NewsletterBanner />
        </section>
      </main>

      <Footer />
    </div>
  );
}
