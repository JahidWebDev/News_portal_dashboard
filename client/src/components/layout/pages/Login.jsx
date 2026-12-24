/* eslint-disable no-undef */
import React, { useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import storeContext from "../../../context/storeContext";
import { base_url } from "../../../config/config";
import logo from "../../../assets/images/InfomailIcon.png";

const Icon = ({ children, className = "w-5 h-5" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const inputClass =
  "w-full h-14 pl-12 text-base text-gray-900 placeholder-gray-400 bg-gray-50 border border-gray-200 rounded-xl outline-none transition focus:bg-white focus:border-red-500 focus:ring-4 focus:ring-red-500/10";

const Login = () => {
  const [loader, setLoader] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { dispatch } = useContext(storeContext);
  const navigate = useNavigate();

  const [state, setState] = useState({
    email: "",
    password: ""
  });

  const inputHandle = (e) => {
    setState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (!state.email || !state.password) {
      toast.error("Email and password are required");
      return;
    }

    setLoader(true);

    try {
      const { data } = await axios.post(`${base_url}/api/login`, state);

      toast.success(data?.message || "Login Successful");

      if (data?.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        dispatch({
          type: "LOGIN_SUCCESS",
          payload: {
            token: data.token,
            user: data.user
          }
        });

        const role = data?.user?.role?.toLowerCase();

        setTimeout(() => {
          if (role === "admin") navigate("/dashboard/admin");
          else if (role === "writer") navigate("/dashboard/writer");
          else navigate("/dashboard/unable-access");
        }, 800);
      }

      setState({ email: "", password: "" });
      setShowPassword(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-gray-950 via-gray-900 to-red-950">
      <div className="w-full max-w-4xl grid md:grid-cols-2 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/50">

        {/* Brand panel */}
        <div className="relative flex flex-col items-center justify-center gap-8 overflow-hidden bg-gradient-to-br from-red-600 to-red-900 p-8 md:p-12 text-center text-white">
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-black/15" />

          <div className="relative bg-white rounded-2xl px-6 py-4 shadow-xl">
            <img src={logo} alt="Sobdopoth logo" className="w-40 md:w-48 object-contain" />
          </div>

          <div className="relative hidden md:block">
            <h2 className="text-3xl font-bold">Welcome Back!</h2>
            <p className="mt-3 text-red-100 leading-relaxed">
              Manage your news, articles and dashboard from one place.
            </p>
          </div>
        </div>

        {/* Form panel */}
        <div className="p-7 sm:p-10 md:p-12">
          <h1 className="text-3xl font-bold text-gray-900">Sign in</h1>
          <p className="mt-2 mb-8 text-gray-500">Login to access your dashboard</p>

          <form onSubmit={submit} className="space-y-5">

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Icon>
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </Icon>
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={state.email}
                  onChange={inputHandle}
                  placeholder="Enter your email"
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Icon>
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </Icon>
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={state.password}
                  onChange={inputHandle}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-14`}
                />

                {/* Eye button */}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <Icon>
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                    {showPassword && <path d="M4 4l16 16" />}
                  </Icon>
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loader}
              className="w-full h-14 flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white text-lg font-semibold shadow-lg shadow-red-600/30 transition hover:from-red-700 hover:to-red-800 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loader && (
                <span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              )}
              {loader ? "Logging in..." : "Login Now"}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;