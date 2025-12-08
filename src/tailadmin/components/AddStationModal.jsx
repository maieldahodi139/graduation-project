import { useState } from "react";
import { addresses } from "../../tailadmin/data/addresses";

export default function AddStationModal({ isOpen, onClose }) {
  const [stationType, setStationType] = useState("main");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-[600px] rounded-xl shadow-lg p-6">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700">Add Station</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>

        {/* Station Type */}
        <label className="block mb-2 text-sm font-medium text-gray-600">
          Station Type
        </label>
        <select
          className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4"
          value={stationType}
          onChange={(e) => setStationType(e.target.value)}
        >
          <option value="main">Main Station</option>
          <option value="branch">Branch</option>
        </select>

        {/* Main Station Form */}
        {stationType === "main" && (
          <>
            <label className="block mb-2 text-sm font-medium">Station Name</label>
            <input className="input-form" placeholder="Enter station name" />

            <label className="block mt-4 mb-2 text-sm font-medium">Ownership Type</label>
            <input className="input-form" placeholder="CMWU / Donor / Others" />

            <label className="block mt-4 mb-2 text-sm font-medium">Daily Capacity (m³/day)</label>
            <input className="input-form" type="number" placeholder="Example: 450" />

            <label className="block mt-4 mb-2 text-sm font-medium">Select Address</label>
            <select className="input-form">
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.governorate} – {addr.locality} – {addr.neighborhood}
                </option>
              ))}
            </select>
          </>
        )}

        {/* Branch Form */}
        {stationType === "branch" && (
          <>
            <label className="block mb-2 text-sm font-medium">Branch Name</label>
            <input className="input-form" placeholder="Enter branch name" />

            <label className="block mt-4 mb-2 text-sm font-medium">Parent Station</label>
            <select className="input-form">
              <option>Shorouq Desalination Plant</option>
              <option>Sheikh Radwan Filling Point</option>
              <option>Al-Zahra Water Plant</option>
            </select>

            <label className="block mt-4 mb-2 text-sm font-medium">Daily Capacity (m³/day)</label>
            <input className="input-form" type="number" placeholder="Example: 600" />

            <label className="block mt-4 mb-2 text-sm font-medium">Select Address</label>
            <select className="input-form">
              {addresses.map((addr) => (
                <option key={addr.id} value={addr.id}>
                  {addr.governorate} – {addr.locality} – {addr.neighborhood}
                </option>
              ))}
            </select>
          </>
        )}

        {/* Actions */}
        <div className="flex justify-end mt-6 gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>

          <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
            Save
          </button>
        </div>

      </div>
    </div>
  );
}
