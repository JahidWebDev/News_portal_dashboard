/* eslint-disable no-undef */
import React, { useState, useContext } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import storeContext from "../../../context/storeContext";
import { base_url } from "../../../config/config";
import logo from "../../../assets/images/Sobdopoth.png";

const Login = () => {
  const [loader, setLoader] = useState(false);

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
      const { data } = await axios.post(
        `${base_url}/api/login`,
        state
      );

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

    } catch (error) {
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-2xl bg-white/95 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.35)] rounded-[30px] p-8 md:p-14 border border-white/20">

        {/* Logo */}
        <div className="flex justify-center mb-10">
          <div className="bg-white rounded-2xl p-4 shadow-xl border border-gray-200">
            <img
              src={logo}
              alt="logo"
              className="w-44 md:w-52 object-contain"
            />
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-10">
      

          <p className="text-gray-500 mt-3 text-lg">
            Login to access your dashboard
          </p>
        </div>

        <form onSubmit={submit} className="space-y-7">

          {/* Email */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Email Address
            </label>

            <input
              name="email"
              onChange={inputHandle}
              value={state.email}
              required
              type="email"
              placeholder="Enter your email"
              className="w-full h-[65px] px-6 text-lg text-gray-800 placeholder-gray-400 bg-gray-100 border-2 border-transparent rounded-2xl outline-none focus:border-red-500 focus:bg-white transition-all duration-300"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-3">
              Password
            </label>

            <input
              name="password"
              onChange={inputHandle}
              value={state.password}
              required
              type="password"
              placeholder="Enter your password"
              className="w-full h-[65px] px-6 text-lg text-gray-800 placeholder-gray-400 bg-gray-100 border-2 border-transparent rounded-2xl outline-none focus:border-red-500 focus:bg-white transition-all duration-300"
            />
          </div>

          {/* Button */}
          <button
            disabled={loader}
            type="submit"
            className="w-full h-[65px] bg-black text-white text-xl font-bold rounded-2xl hover:scale-[1.02] active:scale-95 transition-all duration-300"
          >
            {loader ? "Loading..." : "Login Now"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Login;