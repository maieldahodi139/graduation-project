// src/tailadmin/pages/trucks/AddTruckPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const TRUCKS_STORAGE_KEY = "wt_trucks";

const AddTruckPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    truckNumber: "",
    plateNumber: "",
    capacityCups: "",
    ownershipType: "UTILITY",
    ownerName: "",
    funder: "",
    status: "ACTIVE",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.truckNumber.trim()) {
      newErrors.truckNumber = "Truck number is required";
    }

    if (!form.plateNumber.trim()) {
      newErrors.plateNumber = "Plate number is required";
    }

    if (!form.capacityCups.toString().trim()) {
      newErrors.capacityCups = "Capacity is required";
    } else if (isNaN(Number(form.capacityCups))) {
      newErrors.capacityCups = "Capacity must be a number";
    } else if (Number(form.capacityCups) <= 0) {
      newErrors.capacityCups = "Capacity must be > 0";
    }

    if (!form.ownerName.trim()) {
      newErrors.ownerName = "Owner / contractor name is required";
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

    // قراءة الشاحنات الموجودة من localStorage
    let existingTrucks = [];
    try {
      const saved = localStorage.getItem(TRUCKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          existingTrucks = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read trucks from storage", err);
    }

    // توليد ID جديد
    const nextId =
      existingTrucks.length > 0
        ? Math.max(...existingTrucks.map((t) => Number(t.id) || 0)) + 1
        : 1;

    const newTruck = {
      id: nextId,
      truckNumber: form.truckNumber.trim(),
      plateNumber: form.plateNumber.trim(),
      capacityCups: Number(form.capacityCups),
      ownershipType: form.ownershipType,
      ownerName: form.ownerName.trim(),
      funder: form.funder.trim() || "",
      status: form.status,
      notes: form.notes.trim() || "",
    };

    const updated = [...existingTrucks, newTruck];

    try {
      localStorage.setItem(TRUCKS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save trucks to storage", err);
    }

    // الرجوع لقائمة الشاحنات
    navigate("/trucks");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* الهيدر */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add new truck
          </h1>
          <p className="text-sm text-gray-500">
            إضافة شاحنة جديدة لأسطول نقل المياه مع بيانات الملكية والسعة والحالة.
          </p>
        </div>

        <Link
          to="/trucks"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to trucks
        </Link>
      </div>

      {/* فورم الإضافة */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 p-4 text-sm">
          {/* Truck number */}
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
              placeholder="e.g. WT-005"
            />
            {errors.truckNumber && (
              <p className="mt-1 text-xs text-red-500">
                {errors.truckNumber}
              </p>
            )}
          </div>

          {/* Plate number */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Plate number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="plateNumber"
              value={form.plateNumber}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 3-1234-90"
            />
            {errors.plateNumber && (
              <p className="mt-1 text-xs text-red-500">
                {errors.plateNumber}
              </p>
            )}
          </div>

          {/* Capacity */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Capacity (cups) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="capacityCups"
              value={form.capacityCups}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 40"
            />
            {errors.capacityCups && (
              <p className="mt-1 text-xs text-red-500">
                {errors.capacityCups}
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
              <option value="UTILITY">UTILITY</option>
              <option value="RENTED">RENTED</option>
              <option value="DONOR">DONOR</option>
            </select>
          </div>

          {/* Owner / contractor */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Owner / contractor <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="ownerName"
              value={form.ownerName}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. CMWU, contractor name…"
            />
            {errors.ownerName && (
              <p className="mt-1 text-xs text-red-500">{errors.ownerName}</p>
            )}
          </div>

          {/* Funder */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Funder (optional)
            </label>
            <input
              type="text"
              name="funder"
              value={form.funder}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. UNICEF, ICRC…"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
              <option value="INACTIVE">INACTIVE</option>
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
              placeholder="Extra info (maintenance, remarks, etc.)"
            />
          </div>

          {/* أزرار */}
          <div className="flex justify-end gap-2 pt-2">
            <Link
              to="/trucks"
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Save truck
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTruckPage;
