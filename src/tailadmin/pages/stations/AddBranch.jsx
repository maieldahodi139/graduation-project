// src/tailadmin/pages/stations/AddBranch.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const STATIONS_STORAGE_KEY = "wt_stations";

const AddBranch = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    parentName: "",
    branchName: "",
    governorate: "",
    area: "",
    latitude: "",
    longitude: "",
    dailyCapacityCups: "",
    ownershipType: "OWNED", // OWNED / CONTRACTED
    status: "ACTIVE", // ACTIVE / MAINTENANCE / DAMAGED / INACTIVE
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.parentName.trim()) {
      newErrors.parentName = "Parent station name is required";
    }

    if (!form.branchName.trim()) {
      newErrors.branchName = "Branch name is required";
    }

    if (!form.governorate.trim()) {
      newErrors.governorate = "Governorate is required";
    }

    if (!form.dailyCapacityCups.toString().trim()) {
      newErrors.dailyCapacityCups = "Daily capacity is required";
    } else if (isNaN(Number(form.dailyCapacityCups))) {
      newErrors.dailyCapacityCups = "Capacity must be a number";
    } else if (Number(form.dailyCapacityCups) < 0) {
      newErrors.dailyCapacityCups = "Capacity must be ≥ 0";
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

    // read existing branches from localStorage
    let existingBranches = [];
    try {
      const saved = localStorage.getItem(STATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          existingBranches = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read stations from storage", err);
    }

    const nextId =
      existingBranches.length > 0
        ? Math.max(...existingBranches.map((b) => Number(b.id) || 0)) + 1
        : 1;

    const newBranch = {
      id: nextId,
      parentName: form.parentName.trim(),
      branchName: form.branchName.trim(),
      governorate: form.governorate,
      area: form.area.trim(),
      latitude:
        form.latitude.toString().trim() === "" ? null : Number(form.latitude),
      longitude:
        form.longitude.toString().trim() === ""
          ? null
          : Number(form.longitude),
      dailyCapacityCups: Number(form.dailyCapacityCups),
      ownershipType: form.ownershipType,
      status: form.status,
      notes: form.notes.trim() || "",
    };

    const updated = [...existingBranches, newBranch];

    try {
      localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save stations to storage", err);
    }

    // go back to stations list
    navigate("/stations");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add station branch
          </h1>
          <p className="text-sm text-gray-500">
            إضافة فرع جديد لمحطة تحلية مع تحديد السعة اليومية والحالة التشغيلية.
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
          {/* Parent station name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Parent station <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="parentName"
              value={form.parentName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Al-Saleh Station"
            />
            {errors.parentName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.parentName}
              </p>
            )}
          </div>

          {/* Branch name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Branch name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="branchName"
              value={form.branchName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Al-Saleh – Sheikh Radwan"
            />
            {errors.branchName && (
              <p className="mt-1 text-xs text-red-500">
                {errors.branchName}
              </p>
            )}
          </div>

          {/* Governorate + Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Area
              </label>
              <input
                type="text"
                name="area"
                value={form.area}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Neighborhood / area"
              />
            </div>
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Latitude
              </label>
              <input
                type="number"
                step="0.000001"
                name="latitude"
                value={form.latitude}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Latitude"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Longitude
              </label>
              <input
                type="number"
                step="0.000001"
                name="longitude"
                value={form.longitude}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Longitude"
              />
            </div>
          </div>

          {/* Daily capacity */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Daily capacity (cups) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="dailyCapacityCups"
              value={form.dailyCapacityCups}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 25000"
            />
            {errors.dailyCapacityCups && (
              <p className="mt-1 text-xs text-red-500">
                {errors.dailyCapacityCups}
              </p>
            )}
          </div>

          {/* Status + Ownership */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Branch status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="MAINTENANCE">MAINTENANCE</option>
                <option value="DAMAGED">DAMAGED</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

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
              placeholder="Extra info (restrictions, maintenance remarks…)"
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
              Save branch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBranch;
