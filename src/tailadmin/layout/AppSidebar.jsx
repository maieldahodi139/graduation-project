import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  HiOutlineViewGrid,
  HiOutlineCog,
  HiOutlineFolder,
  HiOutlineCurrencyDollar,
  HiOutlineLockClosed,
  HiOutlineChartBar,
  HiChevronDown,
  HiMenuAlt2,
} from "react-icons/hi";

const Sidebar = () => {
  const [openMenu, setOpenMenu] = useState("");
  const [collapsed, setCollapsed] = useState(false);

  const toggleMenu = (menu) => {
    if (collapsed) return;
    setOpenMenu((prev) => (prev === menu ? "" : menu));
  };

  return (
  <aside
  className={`
        h-screen bg-[#0485A2] text-white border-r border-[#04A1BF]
        flex flex-col justify-between transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}
      `}
>

      <div className="px-4 pt-6">

        {/* LOGO + COLLAPSE BTN */}
        <div className="flex items-center justify-between mb-6">
         {!collapsed ? (
  <div className="flex items-center gap-2">
    <img src="../../../public/image/cmwu.png" alt="logo" className="w-20 h-20 object-contain" />
    <span className="font-semibold text-lg">CMWU</span>
  </div>
) : (
  <div className="w-full flex justify-center">
   
  </div>
)}


          {/* Collapse Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg hover:bg-gray-200 transition"
          >
            <HiMenuAlt2 size={20} />
          </button>
        </div>

        {/* SECTION TITLE */}
        {!collapsed && (
          <p className="text-xs text-[#A6F2D2] uppercase tracking-wide mb-3"
>
            Menu
          </p>
        )}

        {/* MENU GROUPS */}
        <SidebarGroup
          title="Dashboard"
          icon={<HiOutlineViewGrid size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "dashboard"}
          toggle={() => toggleMenu("dashboard")}
          items={[{ label: "Ecommerce", to: "/" }]}
        />

        <SidebarGroup
          title="Operations"
          icon={<HiOutlineCog size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "operations"}
          toggle={() => toggleMenu("operations")}
          items={[
            { label: "Trucks", to: "/trucks" },
            { label: "Drivers", to: "/drivers" },
            { label: "Workers", to: "/workers" },
            { label: "Trips", to: "/trips" },
            { label: "Stations", to: "/stations" },
          ]}
        />

        <SidebarGroup
          title="Donors & Projects"
          icon={<HiOutlineFolder size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "donors"}
          toggle={() => toggleMenu("donors")}
          items={[
            { label: "Donors List", to: "/donors" },
            { label: "Projects", to: "/projects" },
            { label: "Funding", to: "/funding" },
          ]}
        />

        <SidebarGroup
          title="Financial"
          icon={<HiOutlineCurrencyDollar size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "financial"}
          toggle={() => toggleMenu("financial")}
          items={[
            { label: "Fuel Refills", to: "/fuel-refills" },
            { label: "Claims", to: "/claims" },
          ]}
        />

        {/* OTHERS */}
        {!collapsed && (
          <p className="text-xs text-[#A6F2D2] uppercase tracking-wide mt-6 mb-3"

>
            Others
          </p>
        )}

        <SidebarGroup
          title="Admin"
          icon={<HiOutlineLockClosed size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "admin"}
          toggle={() => toggleMenu("admin")}
          items={[
            { label: "Users", to: "/users" },
            { label: "Roles", to: "/roles" },
          ]}
        />

        <SidebarGroup
          title="Reports"
          icon={<HiOutlineChartBar size={20} />}
          collapsed={collapsed}
          isOpen={openMenu === "reports"}
          toggle={() => toggleMenu("reports")}
          items={[
            { label: "Operational Reports", to: "/reports" },
            { label: "Donor Reports", to: "/donor-reports" },
          ]}
        />
      </div>

      {/* FOOTER */}
      <div className="px-4 py-5 border-t border-gray-300 text-center">
        {!collapsed ? (
          <>
            <p className="text-sm font-semibold">CMWU – WT System</p>
            <p className="text-xs text-gray-500 mt-1">
              Water Trucking Dashboard
            </p>
            <p className="text-[10px] text-gray-400 mt-3">
              © 2025 Coastal Municipalities Water Utility
            </p>
          </>
        ) : (
          <p className="text-[10px] text-gray-400">© 2025</p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;



/* ========================== GROUP COMPONENT ========================== */

const SidebarGroup = ({ title, icon, items, isOpen, toggle, collapsed }) => {
  return (
    <div className="mb-2">
      
    <button
  onClick={toggle}
  className={`
    flex w-full items-center justify-between px-3 py-2 rounded-lg transition
    hover:bg-[#04A1BF]
    ${isOpen ? "bg-[#04A1BF] text-white" : "text-[#E6FBFF]"}
  `}
>

      
        <div className="flex items-center gap-3">
          {icon}
          {!collapsed && <span>{title}</span>}
        </div>

        {!collapsed && (
          <HiChevronDown
            size={18}
            className={`
              transition-transform
              ${isOpen ? "rotate-180" : ""}
            `}
          />
        )}
      </button>

      {/* SUBMENU */}
      {!collapsed && isOpen && (
        <div className="mt-1 ml-10 flex flex-col gap-1">
          {items.map((item, idx) => (
  <Link
  key={idx}
  to={item.to}
  className={`
    px-3 py-1.5 text-sm rounded-md transition
    text-[#E6FBFF]
    hover:bg-[#2ADED4] hover:text-[#045070]
    ${window.location.pathname === item.to ? "bg-[#2ADED4] text-[#045070]" : ""}
  `}
>
  {item.label}
</Link>



          ))}
        </div>
      )}
    </div>
  );
};
