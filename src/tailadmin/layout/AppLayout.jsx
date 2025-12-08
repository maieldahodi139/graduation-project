// src/layout/AppLayout.jsx
import React from "react";
import { Outlet } from "react-router-dom";
import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import Backdrop from "./Backdrop";

const LayoutContent = () => {
  const { isExpanded } = useSidebar();

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <AppSidebar />
        <Backdrop />
      </div>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">
        <AppHeader />

        {/* هنا المحتوى اللي بيتغيّر حسب الصفحة */}
       <main className="
    flex-1 overflow-y-auto 
    px-4 py-4 lg:px-6 lg:py-6
    bg-gradient-to-b from-[#F3FDFF] to-[#E9FAFF]
">


          <Outlet />
        </main>
      </div>
    </div>
  );
};

const AppLayout = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
