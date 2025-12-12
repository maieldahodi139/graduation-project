// src/tailadmin/pages/stations/AddParentStation.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const PARENT_STATIONS_STORAGE_KEY = "wt_parent_stations";

const AddParentStation = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    stationName: "",
    governorate: "",
    ownershipType: "OWNED", // OWNED / CONTRACTED
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.stationName.trim()) {
      newErrors.stationName = "Station name is required";
    }

    if (!form.governorate.trim()) {
      newErrors.governorate = "Governorate is required";
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }

    // read existing parent stations from localStorage
    let existingStations = [];
    try {
      const saved = localStorage.getItem(PARENT_STATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          existingStations = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read parent stations from storage", err);
    }

    const nextId =
      existingStations.length > 0
        ? Math.max(...existingStations.map((s) => Number(s.id) || 0)) + 1
        : 1;

    const newParentStation = {
      id: nextId,
      stationName: form.stationName.trim(),
      governorate: form.governorate,
      ownershipType: form.ownershipType,
      notes: form.notes.trim() || "",
    };

    const updated = [...existingStations, newParentStation];

    try {
      localStorage.setItem(
        PARENT_STATIONS_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch (err) {
      console.error("Failed to save parent stations to storage", err);
    }

    // go back to stations list (or you can change it لو حابة)
    navigate("/stations");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* header نفس ستايل AddTruckPage */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add parent station
          </h1>
          <p className="text-sm text-gray-500">
            إضافة محطة تحلية رئيسية مع بيانات الملكية والملاحظات العامة.
          </p>
        </div>

        <Link
          to="/stations"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to stations
        </Link>
      </div>

      {/* form card */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 p-4 text-sm">
          {/* Station name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Station name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="stationName"
              value={form.stationName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Al-Saleh Station"
            />
            {errors.stationName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.stationName}
              </p>
            )}
          </div>

          {/* Governorate */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Governorate <span className="text-red-500">*</span>
            </label>
            <select
              name="governorate"
              value={form.governorate}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select governorate</option>
              <option value="Gaza">Gaza</option>
              <option value="North Gaza">North Gaza</option>
              <option value="Middle Area">Middle Area</option>
              <option value="Khan Younis">Khan Younis</option>
              <option value="Rafah">Rafah</option>
            </select>
            {errors.governorate && (
              <p className="mt-1 text-xs text-red-500">
                {errors.governorate}
              </p>
            )}
          </div>

          {/* Ownership type */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Ownership type
            </label>
            <select
              name="ownershipType"
              value={form.ownershipType}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="OWNED">OWNED</option>
              <option value="CONTRACTED">CONTRACTED</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Notes (optional)
            </label>
            <textarea
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="General notes about this parent station..."
            />
          </div>

          {/* buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Link
              to="/stations"
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Save parent station
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddParentStation;
