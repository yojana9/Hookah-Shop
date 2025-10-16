
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import Header from "@/components/atoms/header";
import Logo from "@/components/organisms/logo";
import Breadcrumb from "@/components/atoms/breadcrumb";

import { useCart } from "@/context/CartProvider";
import { useAuth } from "@/context/AuthProvider";
import { createOrder } from "@/api/orders";

export default function Payment() {
  const { items, subtotal, shipping, total, clear } = useCart();
  const { token } = useAuth();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [err, setErr] = useState("");

  
  const { savings } = useMemo(() => ({ savings: 0 }), [items]);

 
  const shippingFee = shipping;
  const grandTotal = subtotal + shippingFee - savings;

  async function handleConfirm() {
    if (!items.length) return;
    try {
      setErr("");
      setPlacing(true);
     
      const payloadItems = items.map((i) => ({
        productId: i.productId,
        title: i.title,
        price: Number(i.price || 0),
        qty: Number(i.qty || 1),
        image: i.image || "",
        color: i.color || undefined,
      }));

      const { data } = await createOrder({
        token,
        items: payloadItems,
        subtotal,
        shipping: shippingFee,
        total: grandTotal,
      });

      clear();
      navigate(`/order-success/${data.id}`);
    } catch (e) {
      setErr(e?.message || "Failed to place order");
      navigate("/order-error");
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="bg-white">
      
      <div className="flex items-center justify-center lg:justify-start px-4 sm:px-6 lg:pl-[200px] mt-6 sm:mt-9">
        <Logo href="/" imgSrc="/logo.png" size="xl" alt="EPIC" className="h-8 sm:h-10 w-auto" />
      </div>

      
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 mt-8 sm:mt-6">
        <Breadcrumb
          items={[
            { label: "Cart", href: "/cart" },
            { label: "Shipping", href: "/shipping" },
            { label: <span className="text-purple-800 font-semibold">Payment</span> },
          ]}
        />
      </div>

      
      <main className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 py-4 sm:py-6 lg:py-8">
        <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 lg:gap-0">

          <section className="lg:col-span-2 order-2 lg:order-1">
            <div className="border border-neutral-200 rounded-md bg-white divide-y divide-gray-200 w-full">
     
              <div className="flex flex-col sm:flex-row sm:justify-between px-4 sm:px-6 py-4 gap-2">
                <span className="font-semibold text-gray-800 w-full sm:w-40">Contact</span>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-2">
                  <span className="text-gray-600 text-sm">example@example.com</span>
                  <button type="button" className="text-purple-900 text-xs font-medium underline">
                    Change
                  </button>
                </div>
              </div>

             
              <div className="flex flex-col sm:flex-row sm:justify-between px-4 sm:px-6 py-4 gap-2">
                <span className="font-semibold text-gray-800 w/full sm:w-40">Ship to</span>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-2">
                  <span className="text-gray-600 text-sm">lorem, lorem, USA</span>
                  <button type="button" className="text-purple-900 text-xs font-medium underline">
                    Change
                  </button>
                </div>
              </div>

           
              <div className="flex flex-col sm:flex-row sm:justify-between px-4 sm:px-6 py-4 gap-2">
                <span className="font-semibold text-gray-800 w/full sm:w-40">Shipping method</span>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-2">
                  <span className="text-gray-600 text-sm">
                    {shippingFee > 0 ? `Standard DHL Shipping – $${shippingFee.toFixed(2)}` : "Standard DHL Shipping – Free"}
                  </span>
                  <button type="button" className="text-purple-900 text-xs font-medium underline">
                    Change
                  </button>
                </div>
              </div>
            </div>

            
            <div className="mt-6 p-4">
              <Header text="Payment" size="small" className="mb-2" />
              {err && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2 mb-3">
                  {err}
                </p>
              )}
              <p className="text-gray-600 text-sm leading-relaxed">
                We currently only support cash on delivery. Confirm your order and receive it within
                1–2 days. Enjoy your little treat!
              </p>

            
              <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-3">
                <button
                  type="button"
                  className="flex items-center text-purple-900 text-sm hover:underline"
                  onClick={() => navigate("/shipping")}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                    className="w-4 h-4 mr-1"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                  Return to shipping
                </button>

                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!items.length || placing}
                  className={`${
                    placing ? "bg-purple-400 cursor-not-allowed" : "bg-purple-900 hover:bg-purple-800"
                  } text-white py-2.5 px-6 w-full sm:w-auto rounded-full shadow text-sm font-semibold`}
                >
                  {placing ? "Placing order..." : "CONFIRM"}
                </button>
              </div>
            </div>

    
            <div className="border-t mt-6 sm:mt-10 pt-4 sm:pt-6 px-2 sm:px-4 text-sm text-gray-600 border-gray-300">
              <div className="flex flex-col sm:flex-row text-left gap-3 sm:gap-6">
                <a href="/refund-policy" className="underline hover:text-purple-900">
                  Refund Policy
                </a>
                <a href="/privacy-policy" className="underline hover:text-purple-900">
                  Privacy Policy
                </a>
                <a href="/terms-of-service" className="underline hover:text-purple-900">
                  Terms of Service
                </a>
              </div>
            </div>
          </section>

          
          <div className="space-y-6 border border-neutral-200 rounded-md p-4 sm:p-6 h-auto lg:sticky lg:top-10 w-full order-1 lg:order-2 lg:-mt-30">
           
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 border-b border-gray-200 pb-3"
                >
                  <img
                    src={item.image || "/product.jpg"}
                    alt={item.title}
                    className="w-14 h-20 sm:w-[40px] sm:h-[64px] object-contain"
                    onError={(e) => (e.currentTarget.src = "/product.jpg")}
                  />
                  <div className="leading-tight">
                    <Header
                      text={item.title}
                      size="small"
                      className="text-sm font-semibold text-neutral-800"
                    />
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {item.color ? `Color: ${item.color} • ` : ""}
                      Qty: {item.qty}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-neutral-800">
                        ${Number(item.price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {items.length === 0 && (
                <p className="text-sm text-neutral-600">No items in cart.</p>
              )}
            </div>

            
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <div className="relative w-full">
                <img
                  src="/tag.png"
                  alt="Tag"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 object-contain"
                />
                <input
                  type="text"
                  placeholder="Add promo code"
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-gray-100 text-gray-700 placeholder-gray-400 rounded-full focus:outline-none"
                />
              </div>
              <button className="w-full sm:w-auto px-5 py-2 border border-purple-900 text-purple-900 rounded-full font-semibold text-xs uppercase">
                Apply
              </button>
            </div>

     
            <div>
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-neutral-800 font-medium">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Discount</span>
                    <span className="text-red-600 font-medium">
                      -${savings.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">Delivery Fee</span>
                  <span className="text-neutral-800 font-medium">
                    ${shippingFee.toFixed(2)}
                  </span>
                </div>
                <div className="border-t border-gray-300 pt-2 flex justify-between text-neutral-800">
                  <span>Total</span>
                  <span className="text-neutral-900 font-semibold text-lg">
                    ${grandTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
