// src/tailadmin/pages/Drivers/AddDriverPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const DRIVERS_STORAGE_KEY = "wt_drivers";

const AddDriverPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    nationalId: "",
    phone: "",
    licenseType: "HEAVY",
    status: "ACTIVE",
    currentTruck: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const newErrors = {};

    // الاسم
    if (!form.name.trim()) {
      newErrors.name = "Name is required";
    } else if (form.name.trim().length < 3) {
      newErrors.name = "Name must be at least 3 characters";
    }

    // رقم الجوال + عدم التكرار
    if (!form.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^05[69]\d{7}$/.test(form.phone.trim())) {
      newErrors.phone = "Phone must start with 059/056 and be 10 digits";
    } else {
      const saved = localStorage.getItem(DRIVERS_STORAGE_KEY);
      if (saved) {
        try {
          const existing = JSON.parse(saved);
          if (
            Array.isArray(existing) &&
            existing.some((d) => d.phone === form.phone.trim())
          ) {
            newErrors.phone =
              "This phone number already exists for another driver";
          }
        } catch (err) {
          console.error("Failed to check existing drivers", err);
        }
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

    // قراءة السائقين الحاليين من localStorage
    let existing = [];
    const saved = localStorage.getItem(DRIVERS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
    }

    // إنشاء سائق جديد
    const newDriver = {
      id: Date.now(),
      driverCode: `DR-${(existing.length + 1)
        .toString()
        .padStart(3, "0")}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      licenseType: form.licenseType,
      status: form.status,
      currentTruck: form.currentTruck.trim() || null,
      statusReason: null,
      statusNotes: form.notes.trim() || "",
    };

    const updated = [newDriver, ...existing];
    localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(updated));

    alert("Driver saved ✅");
    navigate("/drivers");
  };

  const handleCancel = () => {
    navigate("/drivers");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* العنوان */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add New Driver
          </h1>
          <p className="text-sm text-gray-500">
            إدخال بيانات سائق جديد ضمن قسم Water Trucking.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCancel}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to drivers
        </button>
      </div>

      {/* الفورم */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 md:grid-cols-2 text-sm"
        >
          {/* الاسم */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Full name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Ahmed Ali"
              value={form.name}
              onChange={handleChange}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* الهوية (اختياري) */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              National ID (optional)
            </label>
            <input
              type="text"
              name="nationalId"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="9–10 digits"
              value={form.nationalId}
              onChange={handleChange}
            />
          </div>

          {/* الجوال */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Phone number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="phone"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 0599000000"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
            )}
          </div>

          {/* نوع الرخصة */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              License type
            </label>
            <select
              name="licenseType"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={form.licenseType}
              onChange={handleChange}
            >
              <option value="HEAVY">HEAVY</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="LIGHT">LIGHT</option>
            </select>
          </div>

          {/* الشاحنة الحالية (اختياري) */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Current truck (optional)
            </label>
            <input
              type="text"
              name="currentTruck"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. WT-001"
              value={form.currentTruck}
              onChange={handleChange}
            />
          </div>

          {/* الحالة */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Status
            </label>
            <select
              name="status"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={form.status}
              onChange={handleChange}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          {/* ملاحظات تشغيلية */}
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Operational notes (optional)
            </label>
            <textarea
              name="notes"
              rows={3}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Any remarks about contract, leave, restrictions..."
              value={form.notes}
              onChange={handleChange}
            />
          </div>

          {/* الأزرار */}
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
            >
              Save Driver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDriverPage;
