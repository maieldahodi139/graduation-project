// src/tailadmin/pages/projects/AddProjectPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const PROJECTS_STORAGE_KEY = "wt_projects";
const DONORS_STORAGE_KEY = "wt_donors";

const AddProjectPage = () => {
  const navigate = useNavigate();

  const [donors, setDonors] = useState([]);

  useEffect(() => {
    try {
      const savedDonors = localStorage.getItem(DONORS_STORAGE_KEY);
      if (savedDonors) {
        const parsed = JSON.parse(savedDonors);
        if (Array.isArray(parsed)) setDonors(parsed);
      }
    } catch (err) {
      console.error("Failed to read donors from storage", err);
    }
  }, []);

  const [form, setForm] = useState({
    name: "",
    code: "",
    donorId: "",
    status: "PLANNED",
    startDate: "",
    endDate: "",
    targetAreas: "",
    totalBudget: "",
    notes: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Project name is required";
    if (!form.status) errs.status = "Status is required";
    if (form.totalBudget && isNaN(Number(form.totalBudget))) {
      errs.totalBudget = "Total budget must be a number";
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

    let existingProjects = [];
    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) existingProjects = parsed;
      }
    } catch (err) {
      console.error("Failed to read projects from storage", err);
    }

    const nextId =
      existingProjects.length > 0
        ? Math.max(...existingProjects.map((p) => Number(p.id) || 0)) + 1
        : 1;

    let donorName = "";
    if (form.donorId) {
      const selected = donors.find(
        (d) => String(d.id) === String(form.donorId)
      );
      donorName = selected ? selected.name : "";
    }

    const newProject = {
      id: nextId,
      name: form.name.trim(),
      code: form.code.trim() || "",
      donorId: form.donorId || null,
      donorName,
      status: form.status,
      startDate: form.startDate || "",
      endDate: form.endDate || "",
      targetAreas: form.targetAreas.trim() || "",
      totalBudget: form.totalBudget ? Number(form.totalBudget) : null,
      notes: form.notes.trim() || "",
    };

    const updated = [...existingProjects, newProject];

    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save projects to storage", err);
    }

    navigate("/projects");
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Add new project
          </h1>
          <p className="text-sm text-gray-500">
            إضافة مشروع ممول جديد وربطه بالممول والمناطق والفترة الزمنية.
          </p>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          ← Back to projects
        </Link>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 p-4 text-sm">
          {/* Project name */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Project name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. UNICEF Gaza Truck Fleet Support"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Project code */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Project code
            </label>
            <input
              type="text"
              name="code"
              value={form.code}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. UNI-TRUCK-2025"
            />
          </div>

          {/* Donor */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Donor (optional)
            </label>
            <select
              name="donorId"
              value={form.donorId}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">No specific donor</option>
              {donors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="PLANNED">PLANNED</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="CLOSED">CLOSED</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-xs text-red-500">{errors.status}</p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Start date
              </label>
              <input
                type="date"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                End date
              </label>
              <input
                type="date"
                name="endDate"
                value={form.endDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Target areas */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Target areas
            </label>
            <input
              type="text"
              name="targetAreas"
              value={form.targetAreas}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Gaza City, North Gaza"
            />
          </div>

          {/* Total budget */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Total budget (USD)
            </label>
            <input
              type="number"
              name="totalBudget"
              value={form.totalBudget}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
            {errors.totalBudget && (
              <p className="mt-1 text-xs text-red-500">
                {errors.totalBudget}
              </p>
            )}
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
              placeholder="Extra info about scope, contracts, assumptions…"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <Link
              to="/projects"
              className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
            >
              Save project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProjectPage;
