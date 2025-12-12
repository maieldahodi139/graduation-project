// src/tailadmin/pages/donors/AddDonorPage.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const DONORS_STORAGE_KEY = "wt_donors";

const AddDonorPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    donorType: "INGO",
    contactEmail: "",
    phone: "",
    status: "ACTIVE",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};

    if (!form.name.trim()) {
      errs.name = "Donor name is required";
    }

    if (!form.donorType) {
      errs.donorType = "Donor type is required";
    }

    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }

    // قراءة الموجود في localStorage
    let existingDonors = [];
    try {
      const saved = localStorage.getItem(DONORS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          existingDonors = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read donors from storage", err);
    }

    // توليد ID جديد
    const nextId =
      existingDonors.length > 0
        ? Math.max(...existingDonors.map((d) => Number(d.id) || 0)) + 1
        : 1;

    const newDonor = {
      id: nextId,
      name: form.name.trim(),
      donorType: form.donorType,
      contactEmail: form.contactEmail.trim() || "",
      phone: form.phone.trim() || "",
      status: form.status,
      notes: form.notes.trim() || "",
    };

    const updated = [...existingDonors, newDonor];

    try {
      localStorage.setItem(DONORS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save donors to storage", err);
    }

    // الرجوع لقائمة الممولين
    navigate("/donors");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add new donor
          </h1>
          <p className="text-sm text-gray-500">
            إضافة ممول جديد (INGO, NGO, حكومة، بلدية، قطاع خاص) مع بيانات
            الاتصال والحالة.
          </p>
        </div>

        <Link
          to="/donors"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to donors
        </Link>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 p-4 text-sm">
          {/* Donor name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Donor name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. UNICEF, Qatar Charity…"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Donor type */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Donor type <span className="text-red-500">*</span>
            </label>
            <select
              name="donorType"
              value={form.donorType}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="INGO">INGO</option>
              <option value="NGO">NGO</option>
              <option value="Government">Government</option>
              <option value="Municipality">Municipality</option>
              <option value="Private">Private</option>
            </select>
            {errors.donorType && (
              <p className="mt-1 text-xs text-red-500">{errors.donorType}</p>
            )}
          </div>

          {/* Contact email */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Contact email
            </label>
            <input
              type="email"
              name="contactEmail"
              value={form.contactEmail}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. info@donor.org"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. +970-59-0000000"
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
              placeholder="Extra info about donor, focus areas, agreements…"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Link
              to="/donors"
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Save donor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDonorPage;
