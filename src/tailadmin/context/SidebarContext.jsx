// src/context/SidebarContext.jsx
import React, { createContext, useContext, useState } from "react";

const SidebarContext = createContext(null);

export const SidebarProvider = ({ children }) => {
  const [isExpanded, setIsExpanded] = useState(true);   // للـ Desktop
  const [isMobileOpen, setIsMobileOpen] = useState(false); // للـ Mobile
  const [isHovered, setIsHovered] = useState(false);    // لو حبيتي hover behavior لاحقًا

  const toggleSidebar = () => setIsExpanded(prev => !prev);
  const toggleMobileSidebar = () => setIsMobileOpen(prev => !prev);

  const value = {
    isExpanded,
    isMobileOpen,
    isHovered,
    setIsHovered,
    toggleSidebar,
    toggleMobileSidebar,
  };

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
};

export const useSidebar = () => {
  const ctx = useContext(SidebarContext);
  if (!ctx) {
    throw new Error("useSidebar must be used within SidebarProvider");
  }
  return ctx;
};
