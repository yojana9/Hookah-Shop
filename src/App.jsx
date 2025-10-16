
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "@/components/organisms/Navbar";
import Newsletter from "@/components/organisms/Newsletter";
import Footer from "@/components/organisms/Footer";
import ProductCard from "@/components/atoms/card";
import HeroSection from "@/components/HeroSection";
import Testimonials from "@/components/organisms/testimonials";
import AgeGate from "@/components/organisms/AgeGate";


import AuthProvider from "@/context/AuthProvider.jsx";
import CartProvider from "@/context/CartProvider.jsx";
import ProtectedRoute from "@/components/ProtectedRoute.jsx";

import ProductPage from "./pages/ProductPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import ShippingPage from "./pages/ShippingPage.jsx";
import PaymentPage from "./pages/Payment.jsx";        
import NotFound from "./pages/NotFound.jsx";
import OrderSuccess from "./pages/OrderSucess.jsx";
import OrderError from "./pages/OrderError.jsx";
import ProductDetail from "./pages/ProductDetails.jsx";

export default function App() {
  return (
    <AgeGate>
      
      <AuthProvider>
        <CartProvider>
          <Routes>
          
            <Route
              path="/"
              element={
                <div className="min-h-screen bg-gray-50 flex flex-col">
                  <Navbar />
                  <main className="flex-1">
                    <HeroSection
                      image="/hero.png?v=2"
                      title="Windpipe 1.2 is live."
                      subItems={["Live boldly!"]}
                      subtitle="Smoother hits, sleek modern design."
                      ctaText="ORDER NOW"
                      onCtaClick={() => console.log("Order Now clicked")}
                    />

                    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                      <ProductCard />
                    </div>

                    <section className="bg-white border-t">
                      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                        <Testimonials />
                      </div>
                    </section>
                  </main>

                  <section className="bg-white border-t">
                    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
                      <Newsletter />
                    </div>
                  </section>

                  <Footer />
                </div>
              }
            />

            
            <Route path="/product" element={<ProductPage />} />
            <Route path="/products" element={<ProductPage />} /> {/* alias */}
            <Route path="/product/:slugOrId" element={<ProductDetail />} />

            
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

          
            <Route path="/cart" element={<CartPage />} />
            <Route path="/shipping" element={<ShippingPage />} />

            
            <Route
              path="/payment"
              element={
                <ProtectedRoute>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
            <Route path="/checkout" element={<Navigate to="/payment" replace />} />

            <Route path="/order/success" element={<OrderSuccess />} />
            <Route path="/order/error" element={<OrderError />} />
            <Route path="/order-success/:id" element={<OrderSuccess />} />
            <Route path="/order-error" element={<OrderError />} />

            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </AgeGate>
  );
}
