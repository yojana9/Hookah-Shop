
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Header from "@/components/atoms/header";
import { useAuth } from "@/context/AuthProvider";

export default function LoginPage() {
  const { login } = useAuth();                    
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const next = sp.get("next") || "/";            

  const [identifier, setIdentifier] = useState(""); 
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      await login(identifier, password);         
      navigate(next);
    } catch (e) {
      setErr(e?.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-screen h-screen flex flex-col bg-white overflow-hidden">
      
      <Header />

    
      <main className="flex flex-1 w-full flex-col lg:flex-row h-[calc(100vh-80px)]">
      
        <div className="hidden lg:block lg:w-1/2 h-full">
          <img
            src="/rays.png"
            alt="Login Illustration"
            className="h-full w-full object-cover"
          />
        </div>

        
        <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-4 sm:p-6 lg:p-10 h-full">
          <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl flex flex-col justify-center">
            <Header text="WELCOME AGAIN" className="text-center mb-6" />

         
            <button
              type="button"
              className="w-full border border-gray-300 py-2 rounded-full flex items-center justify-center gap-2 mb-4 hover:shadow-md"
            >
              <img
                src="https://www.svgrepo.com/show/475656/google-color.svg"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="text-sm font-medium text-gray-700">
                Continue with Google
              </span>
            </button>

            <div className="flex items-center my-4">
              <div className="flex-grow h-px bg-gray-300" />
              <span className="px-3 text-sm text-gray-500">OR</span>
              <div className="flex-grow h-px bg-gray-300" />
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              {err && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  {err}
                </p>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email or Username
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 text-base"
                  placeholder="example@example.com or your username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 text-base"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>

              <div className="flex justify-between items-center text-sm">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  Remember me
                </label>
                <Link to="/forgot-password" className="text-gray-600 hover:underline">
                  Forgot Password
                </Link>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full text-white py-3 rounded-full transition text-base font-medium ${
                  submitting
                    ? "bg-purple-400 cursor-not-allowed"
                    : "bg-purple-800 hover:bg-purple-900"
                }`}
              >
                {submitting ? "Logging in..." : "LOG IN"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
              Don’t have an account?{" "}
              <Link to="/signup" className="text-purple-700 font-medium hover:underline">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
