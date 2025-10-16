
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/atoms/header";
import { useAuth } from "@/context/AuthProvider";

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState({ month: "", day: "", year: "" });
  const [acceptTos, setAcceptTos] = useState(false);
  const [isAdult, setIsAdult] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSignup(e) {
    e.preventDefault();
    setErr("");
    setEmailError("");

    if (!acceptTos) return setErr("Please accept the Privacy Policy and T&C.");
    if (!isAdult) return setErr("You must be 18+ to create an account.");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError("Enter a valid email");
      return;
    }
    if (password.length < 8) {
      setErr("Password must be at least 8 characters.");
      return;
    }

    const autoUsername = email.split("@")[0] + "_" + Math.floor(Math.random() * 10000);

    setSubmitting(true);
    try {
      await register(autoUsername, email.trim(), password);
      navigate("/");
    } catch (e) {
      setErr(e?.message || "Signup failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-screen min-h-screen lg:h-screen flex flex-col lg:flex-row w-full lg:overflow-hidden">
      <div className="hidden lg:block lg:w-1/2 h-full">
        <img src="/rays.png" alt="Background" className="w-full h-full object-cover" />
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white p-4 sm:p-6 lg:p-10 h-auto lg:h-full overflow-y-auto lg:overflow-hidden overscroll-contain">
        <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl flex flex-col justify-center py-6 lg:py-0 pb-24 lg:pb-0">
          <Header text="SIGN UP NOW" size="medium" className="text-center mb-6" />

          <button
            type="button"
            className="w-full border border-gray-300 py-2 rounded-full flex items-center justify-center gap-2 mb-4 hover:shadow-md"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-5 h-5"
            />
            Continue with Google
          </button>

          <div className="flex items-center my-4">
            <div className="flex-grow h-px bg-gray-300" />
            <span className="px-3 text-sm text-gray-500">OR</span>
            <div className="flex-grow h-px bg-gray-300" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {err && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">{err}</p>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="First name"
                value={first}
                onChange={(e) => setFirst(e.target.value)}
                className="w-full sm:w-1/2 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black text-base"
              />
              <input
                type="text"
                placeholder="Last name"
                value={last}
                onChange={(e) => setLast(e.target.value)}
                className="w-full sm:w-1/2 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                placeholder="example@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 border ${
                  emailError ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-purple-600"
                } rounded-full focus:outline-none focus:ring-2 placeholder-black text-base`}
                required
              />
              {emailError && <p className="text-sm text-red-600 mt-1">{emailError}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of birth</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Month"
                  value={dob.month}
                  onChange={(e) => setDob({ ...dob, month: e.target.value })}
                  className="w-full sm:w-1/3 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black"
                />
                <input
                  type="text"
                  placeholder="Date"
                  value={dob.day}
                  onChange={(e) => setDob({ ...dob, day: e.target.value })}
                  className="w-full sm:w-1/3 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black"
                />
                <input
                  type="text"
                  placeholder="Year"
                  value={dob.year}
                  onChange={(e) => setDob({ ...dob, year: e.target.value })}
                  className="w-full sm:w-1/3 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black"
                />
              </div>
            </div>

            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder-black"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Use 8 or more characters with a mix of letters and symbols
              </p>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={acceptTos}
                  onChange={(e) => setAcceptTos(e.target.checked)}
                />
                <span>
                  By creating an account, I agree to{" "}
                  <span className="text-purple-700 font-medium hover:underline cursor-pointer">
                    Privacy Policy
                  </span>{" "}
                  and{" "}
                  <span className="text-purple-700 font-medium hover:underline cursor-pointer">
                    T&C.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={isAdult}
                  onChange={(e) => setIsAdult(e.target.checked)}
                />
                I am legit 18+ years old as of today’s date.
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full text-white py-3 rounded-full transition text-base font-medium ${
                submitting ? "bg-purple-400 cursor-not-allowed" : "bg-purple-800 hover:bg-purple-900"
              }`}
            >
              {submitting ? "Creating account..." : "SIGN UP"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-700 font-medium hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
