
"use client";

import React, { useContext, useState } from "react";
import profile from "../../assets/images/handsom.jpg";
import { FiSearch } from "react-icons/fi";
import storeContext from "../../context/storeContext";

const Header = () => {
  const { store } = useContext(storeContext);
  const [search, setSearch] = useState("");

  const user = store?.user;

  return (
    <header className="w-full px-4 md:px-5 pt-4 sticky top-0 z-50">
      <div className="w-full min-h-[70px] rounded-xl flex flex-col sm:flex-row justify-between items-center gap-3 px-5 sm:px-6 py-3 bg-white shadow-sm border border-gray-100">

        {/* Search */}
        <div className="relative w-full sm:w-[300px]">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none border-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 h-10 text-sm transition"
          />
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">

          <div className="flex flex-col justify-center items-end leading-tight">
            <span className="text-sm font-semibold text-gray-700">
              {user?.name || "Loading..."}
            </span>

            <span className="text-xs text-gray-500 capitalize">
              {user?.role || ""}
            </span>
          </div>

          {/* Profile Image */}
          <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-gray-100 shrink-0">
            <img
              className="w-full h-full object-cover"
              src={user?.image || profile.src || profile}
              alt="User profile"
            />
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;
