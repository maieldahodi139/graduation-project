import { useNavigate } from "react-router-dom";
import { useState } from "react";


export default function StationsPage() {
  const [stationsList, setStationsList] = useState(
  JSON.parse(localStorage.getItem("stations")) || []
);

  const navigate = useNavigate();

  // مؤقتاً بيانات محطات ثابتة
  const stations = [
    {
      id: 1,
      name: "Shorouq Desalination Plant",
      ownership: "CMWU",
      capacity: 450,
    },
    {
      id: 2,
      name: "Sheikh Radwan Plant",
      ownership: "Contract – UNICEF",
      capacity: 320,
    },
  ];

  return (
    <div className="p-6">
      {/* Header Row */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-gray-700">Stations</h1>

        {/* Add Station button */}
       
        
      </div>
<div className="flex items-center gap-4 mb-6">
  {/* زر Add Station */}
  <button
    onClick={() => navigate("/stations/add")}
    className="px-5 py-2 bg-[#007E94] text-[#ECFBFF] font-medium rounded-lg shadow hover:bg-[#006b80]"
  >
    + Add Station
  </button>

  {/* زر View all stations */}
  <button
    onClick={() => navigate("/stations/all")}
    className="px-5 py-2 bg-[#ECFBFF] text-[#007E94] font-medium rounded-lg shadow hover:bg-[#dff7ff]"
  >
    Show All Branches
  </button>
</div>





      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stations.map((station) => (
          <div
            key={station.id}
            className="bg-white p-5 rounded-xl shadow border hover:shadow-md transition"
          >
            <h2 className="text-lg font-medium">{station.name}</h2>

            <p className="text-sm text-gray-600 mt-1">
              <strong>Ownership:</strong> {station.ownership}
            </p>

            <p className="text-sm text-gray-600">
              <strong>Capacity:</strong> {station.capacity} m³/day
            </p>

            {/* Buttons */}
            <div className="mt-4 flex gap-3">
            <button
  onClick={() =>
    navigate(`/stations/add-branch/${station.id}`, {
      state: { stationName: station.name },
    })
  }
  className="px-4 py-2 bg-[#007E94] text-[#ECFBFF] rounded-lg shadow hover:bg-[#006b80]"
>
  + Add Branch
</button>


             <button
  onClick={() =>
    navigate("/stations/all", {
      state: {
        filterStationId: station.id,
        stationName: station.name,
      }
    })
  }
  className="px-4 py-2 bg-[#ECFBFF] text-[#007E94] rounded-lg shadow hover:bg-[#dff7ff]"
>
  View Branches
</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
