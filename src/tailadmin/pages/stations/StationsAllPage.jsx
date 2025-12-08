import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export default function StationsAllPage() {
  const location = useLocation();

  const [branches, setBranches] = useState([]);
  const [viewMode, setViewMode] = useState("cards"); 
  const [stationFilter, setStationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  // استلام الفلترة القادمة من صفحة المحطات
  useEffect(() => {
    if (location.state?.filterStationId) {
      setStationFilter(String(location.state.filterStationId));
    }
  }, [location.state]);

  // تحميل الفروع من localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("wt_branches") || "[]");
    setBranches(saved);
  }, []);

  // جلب أسماء المحطات بدون تكرار
  const stationList = [
    ...new Map(branches.map(b => [b.stationId, b.stationName])).entries()
  ];

  // الفلترة
  const filtered = branches.filter((b) => {

    // من زر View Branches
    if (stationFilter && String(b.stationId) !== String(stationFilter)) {
      return false;
    }

    if (statusFilter && b.status !== statusFilter) return false;

    if (search && !(
      b.branchName.toLowerCase().includes(search.toLowerCase()) ||
      b.stationName.toLowerCase().includes(search.toLowerCase())
    )) return false;

    return true;
  });

  return (
    <div className="p-6 space-y-6">

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Stations & Branches Overview
          </h1>
          <p className="text-sm text-gray-500">
            View all branches and filter by station, status, or search.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("cards")}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              viewMode === "cards"
                ? "bg-[#007E94] text-white border-[#007E94]"
                : "bg-white text-gray-700 border-gray-300"
            }`}
          >
            Cards View
          </button>

          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              viewMode === "table"
                ? "bg-[#007E94] text-white border-[#007E94]"
                : "bg-white text-gray-700 border-gray-300"
            }`}
          >
            Table View
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-col md:flex-row gap-4">

        <input
          className="input-form md:flex-1"
          placeholder="Search by station or branch..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* ONLY ONE SELECT NOW ✔ */}
        <select
          className="input-form md:w-52"
          value={stationFilter}
          onChange={(e) => setStationFilter(e.target.value)}
        >
          <option value="">All Stations</option>

          {stationList.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>

        <select
          className="input-form md:w-52"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="UNDER_MAINTENANCE">UNDER MAINTENANCE</option>
          <option value="OUT_OF_SERVICE">OUT OF SERVICE</option>
        </select>

      </div>

      {/* --- VIEW: CARDS --- */}
      {viewMode === "cards" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.length === 0 && (
            <p className="text-gray-500 text-sm">No branches found.</p>
          )}

          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-xl shadow border p-4 hover:shadow-md transition"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <h2 className="text-base font-semibold">{b.branchName}</h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                    {b.status}
                  </span>
                </div>

                <p className="text-xs text-gray-600">
                  Station: <span className="font-medium">{b.stationName}</span>
                </p>

                <p className="text-xs text-gray-600">
                  Capacity: {b.dailyCapacityCups} cups/day
                </p>

                <p className="text-xs text-gray-600">
                  Supervisor: {b.supervisorName}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
      {/* --- VIEW: TABLE --- */}
{viewMode === "table" && (
  <div className="overflow-x-auto bg-white rounded-xl shadow p-4">
    {filtered.length === 0 ? (
      <p className="text-gray-500 text-sm">No branches found.</p>
    ) : (
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gray-100 text-gray-700 border-b">
            <th className="text-left py-2 px-3">Branch Name</th>
            <th className="text-left py-2 px-3">Station</th>
            <th className="text-left py-2 px-3">Capacity (cups/day)</th>
            <th className="text-left py-2 px-3">Supervisor</th>
            <th className="text-left py-2 px-3">Status</th>
          </tr>
        </thead>

        <tbody>
          {filtered.map((b, i) => (
            <tr key={i} className="border-b hover:bg-gray-50">
              <td className="py-2 px-3">{b.branchName}</td>
              <td className="py-2 px-3">{b.stationName}</td>
              <td className="py-2 px-3">{b.dailyCapacityCups}</td>
              <td className="py-2 px-3">{b.supervisorName}</td>
              <td className="py-2 px-3">
                <span
                  className={`px-2 py-0.5 text-xs rounded-full
                  ${
                    b.status === "ACTIVE"
                      ? "bg-green-100 text-green-700"
                      : b.status === "UNDER_MAINTENANCE"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {b.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
)}

    </div>
    
  );
  
}
