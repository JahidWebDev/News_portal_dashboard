import React, { useContext } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AiFillDashboard } from "react-icons/ai";
import { FiUsers } from "react-icons/fi";
import { FaRegNewspaper, FaPlus } from "react-icons/fa";
import { ImProfile } from "react-icons/im";
import { MdLogout, MdCampaign } from "react-icons/md";
import { IoPersonAdd } from "react-icons/io5";
import storeContext from "../../context/storeContext";
import logotwo from "../../assets/images/InfomailLogo.png";

const itemClass =
  "w-full h-11 px-4 rounded-lg flex items-center gap-3 text-[15px] font-medium transition-colors duration-200";

const Sidebar = () => {
  const { store, dispatch } = useContext(storeContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch({ type: "LOGOUT" });
    navigate("/login");
  };

  const menuClass = (path) =>
    `${itemClass} ${
      pathname === path
        ? "bg-black text-white shadow-md"
        : "text-gray-700 hover:bg-gray-100 hover:text-black"
    }`;

  const isAdmin = store.user?.role?.toLowerCase() === "admin";

  const menu = [
    ...(isAdmin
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
    <aside className="w-[250px] h-screen fixed left-0 top-0 flex flex-col bg-white border-r border-gray-200 shadow-sm">
      {/* Logo */}
      <div className="h-28 shrink-0 flex items-center justify-center px-5 border-b border-gray-200">
        <Link to="/" className="flex items-center justify-center">
          <img src={logotwo} alt="logo" className="w-48 max-h-20 object-contain" />
        </Link>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="flex flex-col gap-1.5">
          {menu.map(({ to, label, Icon }) => (
            <li key={to}>
              <Link to={to} className={menuClass(to)}>
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="shrink-0 p-3 border-t border-gray-200">
        <button
          type="button"
          onClick={logout}
          className={`${itemClass} text-gray-700 hover:bg-red-600 hover:text-white`}
        >
          <MdLogout className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;