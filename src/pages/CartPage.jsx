import React from "react";
import { Link } from "react-router-dom";
import Header from "@/components/atoms/header";
import Navbar from "@/components/organisms/Navbar";
import Footer from "@/components/organisms/Footer";
import Breadcrumb from "@/components/atoms/breadcrumb";
import NewsletterBanner from "@/components/organisms/Newsletter";
import { useCart } from "@/context/CartProvider";

export default function CartPage() {
  const { items, update, remove, subtotal, shipping, total } = useCart();

  const discount = 0;
  const delivery = shipping;
  const grandTotal = subtotal - discount + delivery;

  return (
    <>
      <Navbar />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-6">
        <Breadcrumb
          items={[
            { label: <span className="text-gray-500">Home</span>, href: "/" },
            { label: <span className="text-purple-900 font-semibold">Cart</span> },
          ]}
        />
      </div>

      <section className="mx-auto w-full max-w-[1240px] px-4 sm:px-6 py-6 sm:py-8 lg:py-10">
        <Header text="Your Cart" size="medium" className="mb-6 uppercase" />

        {items.length === 0 ? (
          <div className="border border-neutral-200 rounded-md bg-white p-8 text-center">
            <p className="text-neutral-700">Your cart is empty.</p>
            <Link
              to="/products"
              className="inline-block mt-4 px-5 py-2.5 rounded-full bg-purple-900 text-white font-semibold hover:bg-purple-800"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4 sm:gap-6">
         
            <div className="flex-1 border border-neutral-200 rounded-md bg-white overflow-hidden">
              {items.map((item, idx) => (
                <div
                  key={item.productId}
                  className={`flex items-center justify-between px-5 py-4 ${
                    idx !== items.length - 1 ? "border-b border-neutral-200" : ""
                  }`}
                >
                 
                  <div className="flex items-center gap-4">
                    <img
                      src={item.image || "/product.jpg"}
                      alt={item.title}
                      className="w-12 h-16 sm:w-[36px] sm:h-[64px] object-contain"
                      onError={(e) => (e.currentTarget.src = "/product.jpg")}
                    />
                    <div className="leading-tight">
                      <div className="font-semibold text-neutral-800 text-[13px]">
                        {item.title}
                      </div>
                      {!!item.color && (
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          Color: {item.color}
                        </div>
                      )}
                      {idx === 0 && (
                        <span className="inline-block bg-green-100 text-purple-900 text-[10px] font-semibold px-2 py-0.5 rounded mt-1">
                          BEST SELLER
                        </span>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[12px] font-semibold text-black-600">
                          ${Number(item.price).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                 
                  <div className="flex flex-col items-end gap-1 sm:gap-2">
                    <button
                      aria-label="Remove"
                      className="w-7 h-7 grid place-items-center text-neutral-500"
                      onClick={() => remove(item.productId)}
                      title="Remove"
                    >
                      <img
                        src="/trash.png"
                        alt="Delete"
                        className="w-4 h-4 object-contain"
                      />
                    </button>
                    <div className="flex items-center h-8 rounded-full bg-gray-100 text-neutral-700 text-sm">
                      <button
                        className="w-8 h-8 grid place-items-center"
                        onClick={() =>
                          update(item.productId, Math.max(1, (item.qty || 1) - 1))
                        }
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="px-2">{item.qty}</span>
                      <button
                        className="w-8 h-8 grid place-items-center"
                        onClick={() => update(item.productId, (item.qty || 1) + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          
            <div className="w-full border border-neutral-200 rounded-md p-4 sm:p-5 lg:p-6 h-fit">
              <Header text="Order Summary" size="small" className="mb-4" />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-neutral-800">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Discount</span>
                    <span className="text-red-600">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Delivery fee</span>
                  <span className="text-neutral-800">${delivery.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-neutral-800">
                  <span>Total</span>
                  <span className="text-neutral-900 font-semibold">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>

           
              <div className="flex items-center gap-2 mt-4 sm:mt-5">
                <div className="relative w-full">
                  <img
                    src="/tag.png"
                    alt="Tag"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 object-contain"
                  />
                  <input
                    type="text"
                    placeholder="Add promo code"
                    className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100 text-gray-700 placeholder-gray-400 rounded-full focus:outline-none"
                  />
                </div>
                <button
                  className="px-4 sm:px-5 py-2 border border-purple-900 text-purple-900 rounded-full font-semibold text-xs uppercase"
                  type="button"
                >
                  Apply
                </button>
              </div>

             
              <Link
                to="/shipping"
                className="block text-center mt-4 sm:mt-5 w-full px-5 sm:px-6 py-3 bg-purple-900 text-white font-semibold rounded-full shadow hover:bg-purple-800"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </section>

      <NewsletterBanner />
      <Footer />
    </>
  );
}
