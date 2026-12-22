import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiFillDashboard } from "react-icons/ai";
import { FiUsers } from "react-icons/fi";
import { FaRegNewspaper, FaPlus } from "react-icons/fa";
import { ImProfile } from "react-icons/im";
import { MdLogout, MdCampaign } from "react-icons/md";
import { IoPersonAdd } from "react-icons/io5";
import storeContext from "../../context/storeContext";
import logotwo from "../../assets/images/Sobdopoth-News.png";

const Sidebar = () => {
  const { store, dispatch } = useContext(storeContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const menuClass = (path) =>
    `${
      pathname === path
        ? "bg-black text-white shadow-md"
        : "bg-white text-gray-700 hover:bg-black hover:text-white hover:shadow-md"
    } px-3 py-2 w-full rounded-md flex gap-x-3 items-center transition-all duration-200`;

  const menu = [
    ...(store.user?.role === "admin"
      ? [
          { to: "/dashboard/admin", label: "Dashboard", Icon: AiFillDashboard },
          { to: "/dashboard/writer/add", label: "Add Writer", Icon: IoPersonAdd },
          { to: "/dashboard/writers", label: "Writers", Icon: FiUsers },
          { to: "/dashboard/add-ad", label: "Add Advertisement", Icon: MdCampaign },
        ]
      : [
          { to: "/dashboard/writer", label: "Dashboard", Icon: AiFillDashboard },
          { to: "/dashboard/news/create", label: "Add News", Icon: FaPlus },
        ]),
    { to: "/dashboard/news", label: "News", Icon: FaRegNewspaper },
    { to: "/dashboard/profile", label: "Profile", Icon: ImProfile },
  ];

  return (
    <div className="w-[250px] h-screen fixed left-0 top-0 bg-white/70  backdrop-blur-lg shadow-lg flex flex-col justify-between border-r border-white/10">
      {/* Top Section */}
      <div>
        {/* Logo */}
        <div className="h-[70px] pt-20 flex justify-center items-center">
          <Link to="/">
            <img src={logotwo} alt="logo" className="w-30 object-contain" />
          </Link>
        </div>

        {/* Menu */}
        <ul className="px-3 pt-20 flex flex-col gap-y-2 font-medium mt-4">
          {menu.map(({ to, label, Icon }) => (
            <li key={to}>
              <Link to={to} className={menuClass(to)}>
                <Icon className="text-xl" />
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Logout */}
      <div className="p-3">
        <div
          onClick={logout}
          className="px-3 py-2 w-full rounded-md flex gap-x-3 items-center cursor-pointer text-gray-700 transition-all duration-200 hover:bg-red-600 hover:text-white"
        >
          <MdLogout className="text-xl" />
          <span>Logout</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;