const SidebarWidget = () => {
  return (
    <div className="mt-6 p-4 border-t border-gray-200 dark:border-gray-700">

      {/* Project Name */}
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
        CMWU – WT System
      </div>

      {/* Sub-text */}
      <div className="text-xs text-gray-400 mt-1">
        Water Trucking Management Dashboard
      </div>

      {/* Footer */}
      <div className="text-[11px] text-gray-400 mt-3">
        © {new Date().getFullYear()} Developed for Coastal Municipalities Water Utility
      </div>

    </div>
  );
};

export default SidebarWidget;
