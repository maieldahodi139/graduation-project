// src/tailadmin/pages/trips/AddTripPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const TRIPS_STORAGE_KEY = "wt_trips";

const AddTripPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    tripCode: "",
    serviceDate: "",
    shift: "MORNING",
    governorate: "",
    area: "",
    stationBranch: "",
    truckNumber: "",
    driverName: "",
    cupsDelivered: "",
    kmDriven: "",
    status: "PLANNED",
    qualityTds: "",
    qualityCl: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.tripCode.trim()) {
      newErrors.tripCode = "Trip code is required";
    }
    if (!form.serviceDate.trim()) {
      newErrors.serviceDate = "Service date is required";
    }
    if (!form.governorate.trim()) {
      newErrors.governorate = "Governorate is required";
    }
    if (!form.stationBranch.trim()) {
      newErrors.stationBranch = "Station branch is required";
    }
    if (!form.truckNumber.trim()) {
      newErrors.truckNumber = "Truck number is required";
    }
    if (!form.driverName.trim()) {
      newErrors.driverName = "Driver name is required";
    }

    // numeric fields (اختياري لكن لو انكتب لازم يكون رقم)
    if (form.cupsDelivered !== "") {
      if (isNaN(Number(form.cupsDelivered))) {
        newErrors.cupsDelivered = "Delivered cups must be a number";
      } else if (Number(form.cupsDelivered) < 0) {
        newErrors.cupsDelivered = "Delivered cups must be ≥ 0";
      }
    }

    if (form.kmDriven !== "") {
      if (isNaN(Number(form.kmDriven))) {
        newErrors.kmDriven = "KM driven must be a number";
      } else if (Number(form.kmDriven) < 0) {
        newErrors.kmDriven = "KM driven must be ≥ 0";
      }
    }

    if (form.qualityTds !== "") {
      if (isNaN(Number(form.qualityTds))) {
        newErrors.qualityTds = "TDS must be a number";
      }
    }

    if (form.qualityCl !== "") {
      if (isNaN(Number(form.qualityCl))) {
        newErrors.qualityCl = "CL must be a number";
      }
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

    // read existing trips from storage
    let existingTrips = [];
    try {
      const saved = localStorage.getItem(TRIPS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          existingTrips = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read trips from storage", err);
    }

    const nextId =
      existingTrips.length > 0
        ? Math.max(...existingTrips.map((t) => Number(t.id) || 0)) + 1
        : 1;

    const newTrip = {
      id: nextId,
      tripCode: form.tripCode.trim(),
      serviceDate: form.serviceDate,
      shift: form.shift,
      governorate: form.governorate,
      area: form.area.trim(),
      stationBranch: form.stationBranch.trim(),
      truckNumber: form.truckNumber.trim(),
      driverName: form.driverName.trim(),
      cupsDelivered: form.cupsDelivered === "" ? 0 : Number(form.cupsDelivered),
      kmDriven: form.kmDriven === "" ? 0 : Number(form.kmDriven),
      status: form.status,
      qualityTds:
        form.qualityTds === "" ? null : Number(form.qualityTds),
      qualityCl:
        form.qualityCl === "" ? null : Number(form.qualityCl),
      notes: form.notes.trim(),
    };

    const updated = [...existingTrips, newTrip];

    try {
      localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save trips to storage", err);
    }

    navigate("/trips");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add new trip
          </h1>
          <p className="text-sm text-gray-500">
            Add a new water distribution trip: link truck, station, quantities,
            and status.
          </p>
        </div>

        <Link
          to="/trips"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to trips
        </Link>
      </div>

      {/* Form card */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 p-4 text-sm">
          {/* Trip code + date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Trip code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="tripCode"
                value={form.tripCode}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. TR-2025-0005"
              />
              {errors.tripCode && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.tripCode}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Service date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="serviceDate"
                value={form.serviceDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {errors.serviceDate && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.serviceDate}
                </p>
              )}
            </div>
          </div>

          {/* Shift + status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Shift
              </label>
              <select
                name="shift"
                value={form.shift}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="MORNING">MORNING</option>
                <option value="EVENING">EVENING</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Trip status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="PLANNED">PLANNED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          {/* Governorate + area */}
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

          {/* Station branch */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Station branch <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="stationBranch"
              value={form.stationBranch}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Al-Saleh – Sheikh Radwan"
            />
            {errors.stationBranch && (
              <p className="mt-1 text-xs text-red-500">
                {errors.stationBranch}
              </p>
            )}
          </div>

          {/* Truck + driver */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Truck number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="truckNumber"
                value={form.truckNumber}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. WT-001"
              />
              {errors.truckNumber && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.truckNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Driver name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="driverName"
                value={form.driverName}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Driver full name"
              />
              {errors.driverName && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.driverName}
                </p>
              )}
            </div>
          </div>

          {/* Delivered + km */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Delivered quantity (cups)
              </label>
              <input
                type="number"
                name="cupsDelivered"
                value={form.cupsDelivered}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. 12000"
              />
              {errors.cupsDelivered && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.cupsDelivered}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                KM driven
              </label>
              <input
                type="number"
                name="kmDriven"
                value={form.kmDriven}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. 18"
              />
              {errors.kmDriven && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.kmDriven}
                </p>
              )}
            </div>
          </div>

          {/* Water quality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Water quality – TDS (mg/L)
              </label>
              <input
                type="number"
                name="qualityTds"
                value={form.qualityTds}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Optional"
              />
              {errors.qualityTds && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.qualityTds}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Water quality – CL (mg/L)
              </label>
              <input
                type="number"
                name="qualityCl"
                value={form.qualityCl}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Optional"
              />
              {errors.qualityCl && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.qualityCl}
                </p>
              )}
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
              placeholder="Extra info about this trip, restrictions, incidents…"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Link
              to="/trips"
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Save trip
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTripPage;
