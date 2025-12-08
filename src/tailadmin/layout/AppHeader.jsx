import React from "react";
import { HiMenuAlt2, HiOutlineBell, HiOutlineMoon, HiOutlineSearch } from "react-icons/hi";
import { useSidebar } from "../context/SidebarContext";

const AppHeader = () => {
  const { toggleSidebar, toggleMobileSidebar } = useSidebar();

  const handleToggle = () => {
    if (window.innerWidth >= 1024) toggleSidebar();
    else toggleMobileSidebar();
  };

  return (
    <header
      className="
        sticky top-0 z-50 w-full
        bg-gradient-to-r from-[#F3FDFF] to-[#E9FAFF]
        backdrop-blur-md border-b border-[#d9f7fa]
        px-4 py-3 lg:px-6
        shadow-sm
      "
    >
      <div className="flex items-center justify-between w-full">

        {/* Left */}
        <div className="flex items-center gap-3">

          {/* Toggle Sidebar Button */}
          <button
            onClick={handleToggle}
            className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/70 hover:bg-white transition border border-[#bceaf1]"
          >
            <HiMenuAlt2 size={22} className="text-[#0485A2]" />
          </button>

          {/* Search Bar */}
          <div className="hidden md:flex items-center gap-2 bg-white/80 px-4 py-2 rounded-xl border border-[#bfe8f0] shadow-sm">
            <HiOutlineSearch size={18} className="text-[#0485A2]" />
            <input
              type="text"
              placeholder="Search or type command..."
              className="
                bg-transparent outline-none text-sm text-[#045070]
                placeholder:text-[#7caab6]
                w-64
              "
            />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">

          {/* Theme Toggle */}
          <button className="p-2 rounded-full hover:bg-white/70 transition border border-[#beeaf3]">
            <HiOutlineMoon size={20} className="text-[#0485A2]" />
          </button>

          {/* Notifications */}
          <button className="relative p-2 rounded-full hover:bg-white/70 transition border border-[#bdeaf0]">
            <HiOutlineBell size={20} className="text-[#0485A2]" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
          </button>

          {/* User Profile */}
          <div className="flex items-center gap-2 cursor-pointer">
            <img
              src="/avatar.png"
              alt="User"
              className="w-9 h-9 rounded-full border border-[#bfeaf0]"
            />
            <span className="text-[#045070] font-medium hidden md:block">WT Manager</span>
          </div>

        </div>

      </div>
    </header>
  );
};

export default AppHeader;
