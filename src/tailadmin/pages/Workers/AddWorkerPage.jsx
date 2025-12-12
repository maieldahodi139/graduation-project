// src/tailadmin/pages/Workers/AddWorkerPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const WORKERS_STORAGE_KEY = "wt_workers";
const DRIVERS_STORAGE_KEY = "wt_drivers"; // علشان نتأكد رقم الجوال ما يتكرر مع سائق

const AddWorkerPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    nationalId: "",
    phone: "",
    status: "ACTIVE",
    currentAssignment: "",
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

    // رقم الجوال + عدم التكرار بين Workers و Drivers
    if (!form.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^05[69]\d{7}$/.test(form.phone.trim())) {
      newErrors.phone = "Phone must start with 059/056 and be 10 digits";
    } else {
      // تحقق في العمال
      try {
        const savedWorkers = localStorage.getItem(WORKERS_STORAGE_KEY);
        if (savedWorkers) {
          const existingWorkers = JSON.parse(savedWorkers);
          if (
            Array.isArray(existingWorkers) &&
            existingWorkers.some((w) => w.phone === form.phone.trim())
          ) {
            newErrors.phone =
              "This phone number already exists for another worker";
          }
        }
      } catch (err) {
        console.error("Failed to check workers phones", err);
      }

      // تحقق في السائقين
      try {
        const savedDrivers = localStorage.getItem(DRIVERS_STORAGE_KEY);
        if (!newErrors.phone && savedDrivers) {
          const existingDrivers = JSON.parse(savedDrivers);
          if (
            Array.isArray(existingDrivers) &&
            existingDrivers.some((d) => d.phone === form.phone.trim())
          ) {
            newErrors.phone =
              "This phone number already exists for a driver";
          }
        }
      } catch (err) {
        console.error("Failed to check drivers phones", err);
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

    // قراءة العمال الحاليين من localStorage
    let existing = [];
    const saved = localStorage.getItem(WORKERS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
    }

    const newWorker = {
      id: Date.now(),
      workerCode: `WK-${(existing.length + 1)
        .toString()
        .padStart(3, "0")}`,
      name: form.name.trim(),
      phone: form.phone.trim(),
      role: "WORKER",
      status: form.status,
      currentAssignment: form.currentAssignment.trim() || null,
      statusReason: null,
      statusNotes: form.notes.trim() || "",
      nationalId: form.nationalId.trim() || null,
    };

    const updated = [newWorker, ...existing];
    localStorage.setItem(WORKERS_STORAGE_KEY, JSON.stringify(updated));

    alert("Worker saved ✅");
    navigate("/workers");
  };

  const handleCancel = () => {
    navigate("/workers");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* العنوان */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add New Worker
          </h1>
          <p className="text-sm text-gray-500">
            إدخال بيانات عامل جديد ضمن قسم Water Trucking.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCancel}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to workers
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
              placeholder="e.g. Omar Yassin"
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
              placeholder="e.g. 0599333333"
              value={form.phone}
              onChange={handleChange}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
            )}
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

          {/* المهمة الحالية */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Current assignment (optional)
            </label>
            <input
              type="text"
              name="currentAssignment"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. WT-002 – Loading support"
              value={form.currentAssignment}
              onChange={handleChange}
            />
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
              Save Worker
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddWorkerPage;
