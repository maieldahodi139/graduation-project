// src/tailadmin/pages/projects/ProjectsPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const PROJECTS_STORAGE_KEY = "wt_projects";
const DONORS_STORAGE_KEY = "wt_donors";

const initialProjects = [
  {
    id: 1,
    name: "UNICEF Gaza Truck Fleet Support",
    code: "UNI-TRUCK-2025",
    donorId: 1,
    donorName: "UNICEF",
    status: "ACTIVE", // PLANNED, ACTIVE, CLOSED
    startDate: "2025-01-01",
    endDate: "2025-12-31",
    targetAreas: "Gaza City, North Gaza",
    totalBudget: 500000,
    notes: "Covers fuel + O&M for key trucks and stations in Gaza & North.",
  },
  {
    id: 2,
    name: "Qatar Charity Water Distribution",
    code: "QC-WD-2025",
    donorId: 2,
    donorName: "Qatar Charity",
    status: "PLANNED",
    startDate: "2025-03-01",
    endDate: "2026-02-28",
    targetAreas: "Middle Area, Khan Younis",
    totalBudget: 350000,
    notes: "Focus on vulnerable communities in Middle Area and Khan Younis.",
  },
  {
    id: 3,
    name: "ICRC Emergency Support",
    code: "ICRC-EM-2024",
    donorId: null,
    donorName: "ICRC",
    status: "CLOSED",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    targetAreas: "All Gaza Strip",
    totalBudget: 200000,
    notes: "Emergency fuel + maintenance support (closed).",
  },
];

const statusColors = {
  PLANNED: "bg-sky-100 text-sky-700 border border-sky-200",
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  CLOSED: "bg-gray-100 text-gray-700 border border-gray-200",
};

const ProjectsPage = () => {
  // تحميل المشاريع من localStorage أو initialProjects أول مرة
  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem(PROJECTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read projects from storage", err);
    }
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(initialProjects));
    return initialProjects;
  });

  // قائمة الممولين (للعرض فقط)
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

  // بحث وفلاتر
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [donorFilter, setDonorFilter] = useState("ALL");

  // مودالات
  const [viewProject, setViewProject] = useState(null);
  const [editProject, setEditProject] = useState(null);

  // فورم التعديل
  const [editForm, setEditForm] = useState({
    name: "",
    code: "",
    donorId: "",
    donorName: "",
    status: "PLANNED",
    startDate: "",
    endDate: "",
    targetAreas: "",
    totalBudget: "",
    notes: "",
  });
  const [editErrors, setEditErrors] = useState({});

  // أي تعديل على projects نحفظه في localStorage
  useEffect(() => {
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  // خيارات فلتر الممولين (من المشاريع الحالية)
  const donorOptions = useMemo(() => {
    const names = new Set();
    projects.forEach((p) => {
      if (p.donorName) names.add(p.donorName);
    });
    return Array.from(names);
  }, [projects]);

  // تصفية المشاريع
  const filteredProjects = useMemo(() => {
    const text = search.toLowerCase();

    return projects.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(text) ||
        (p.code || "").toLowerCase().includes(text) ||
        (p.donorName || "").toLowerCase().includes(text) ||
        (p.targetAreas || "").toLowerCase().includes(text);

      const matchesStatus =
        statusFilter === "ALL" ? true : p.status === statusFilter;

      const matchesDonor =
        donorFilter === "ALL" ? true : p.donorName === donorFilter;

      return matchesSearch && matchesStatus && matchesDonor;
    });
  }, [projects, search, statusFilter, donorFilter]);

  // إحصائيات بسيطة
  const totalProjects = projects.length;
  const activeCount = useMemo(
    () => projects.filter((p) => p.status === "ACTIVE").length,
    [projects]
  );
  const plannedCount = useMemo(
    () => projects.filter((p) => p.status === "PLANNED").length,
    [projects]
  );

  // فتح مودال التعديل
  const openEditModal = (project) => {
    setEditProject(project);
    setEditErrors({});
    setEditForm({
      name: project.name,
      code: project.code || "",
      donorId: project.donorId ?? "",
      donorName: project.donorName || "",
      status: project.status,
      startDate: project.startDate || "",
      endDate: project.endDate || "",
      targetAreas: project.targetAreas || "",
      totalBudget: project.totalBudget?.toString() || "",
      notes: project.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));

    // لو غيّرتِ donorId، حدّث donorName تلقائياً
    if (name === "donorId") {
      const selected = donors.find(
        (d) => String(d.id) === String(value)
      );
      setEditForm((prev) => ({
        ...prev,
        donorId: value,
        donorName: selected ? selected.name : "",
      }));
    }
  };

  const validateEdit = () => {
    const errs = {};
    if (!editForm.name.trim()) errs.name = "Project name is required";
    if (!editForm.status) errs.status = "Status is required";
    // الكود اختياري
    // الممول اختياري في هذه النسخة
    if (editForm.totalBudget && isNaN(Number(editForm.totalBudget))) {
      errs.totalBudget = "Total budget must be a number";
    }
    return errs;
  };

  const saveEditProject = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setProjects((prev) =>
      prev.map((p) =>
        p.id === editProject.id
          ? {
              ...p,
              name: editForm.name.trim(),
              code: editForm.code.trim() || "",
              donorId: editForm.donorId || null,
              donorName: editForm.donorName.trim() || "",
              status: editForm.status,
              startDate: editForm.startDate || "",
              endDate: editForm.endDate || "",
              targetAreas: editForm.targetAreas.trim() || "",
              totalBudget: editForm.totalBudget
                ? Number(editForm.totalBudget)
                : null,
              notes: editForm.notes.trim() || "",
            }
          : p
      )
    );

    setEditProject(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Projects – Donor-funded Programs
          </h1>
          <p className="text-sm text-gray-500">
            إدارة المشاريع الممولة، مع ربطها بالممولين والمناطق والسعة التشغيلية.
          </p>
        </div>

        <Link
          to="/projects/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Project</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Projects"
          value={totalProjects}
          sub="All donor-funded projects"
        />
        <StatCard
          title="Active Projects"
          value={activeCount}
          sub="Currently running"
        />
        <StatCard
          title="Planned Projects"
          value={plannedCount}
          sub="Not started yet"
        />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by project name, code, donor, area…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Status:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="PLANNED">Planned</option>
              <option value="ACTIVE">Active</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          {/* Donor filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Donor:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={donorFilter}
              onChange={(e) => setDonorFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              {donorOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
              <tr>
                <Th>Project</Th>
                <Th>Donor</Th>
                <Th>Status</Th>
                <Th>Start</Th>
                <Th>End</Th>
                <Th>Budget</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProjects.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No projects match the current filters.
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {project.name}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {project.code || "—"} ·{" "}
                          {project.targetAreas || "No target areas set"}
                        </span>
                      </div>
                    </Td>
                    <Td>{project.donorName || "—"}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          statusColors[project.status] ||
                          "bg-gray-100 text-gray-700 border border-gray-200"
                        }`}
                      >
                        {project.status}
                      </span>
                    </Td>
                    <Td>{project.startDate || "—"}</Td>
                    <Td>{project.endDate || "—"}</Td>
                    <Td>
                      {project.totalBudget != null && project.totalBudget !== ""
                        ? `${project.totalBudget.toLocaleString()} USD`
                        : "—"}
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewProject(project)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(project)}
                        >
                          Edit
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewProject && (
        <Modal
          onClose={() => setViewProject(null)}
          title={`Project details – ${viewProject.name}`}
        >
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Project name" value={viewProject.name} />
            <Row label="Project code" value={viewProject.code || "—"} />
            <Row label="Donor" value={viewProject.donorName || "—"} />
            <Row label="Status" value={viewProject.status} />
            <Row label="Start date" value={viewProject.startDate || "—"} />
            <Row label="End date" value={viewProject.endDate || "—"} />
            <Row label="Target areas" value={viewProject.targetAreas || "—"} />
            <Row
              label="Total budget"
              value={
                viewProject.totalBudget != null && viewProject.totalBudget !== ""
                  ? `${viewProject.totalBudget.toLocaleString()} USD`
                  : "—"
              }
            />

            {viewProject.notes && (
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  {viewProject.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editProject && (
        <Modal
          onClose={() => setEditProject(null)}
          title={`Edit project – ${editProject.name}`}
        >
          <form onSubmit={saveEditProject} className="space-y-4 text-sm">
            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Project name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={editForm.name}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {editErrors.name && (
                <p className="mt-1 text-xs text-red-500">{editErrors.name}</p>
              )}
            </div>

            {/* Code */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Project code
              </label>
              <input
                type="text"
                name="code"
                value={editForm.code}
                onChange={handleEditChange}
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
                value={editForm.donorId}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">No specific donor</option>
                {donors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              {editForm.donorId === "" && editForm.donorName && (
                <p className="mt-1 text-[11px] text-gray-400">
                  Current donor name: {editForm.donorName}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                name="status"
                value={editForm.status}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="PLANNED">PLANNED</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="CLOSED">CLOSED</option>
              </select>
              {editErrors.status && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.status}
                </p>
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
                  value={editForm.startDate}
                  onChange={handleEditChange}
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
                  value={editForm.endDate}
                  onChange={handleEditChange}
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
                value={editForm.targetAreas}
                onChange={handleEditChange}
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
                value={editForm.totalBudget}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {editErrors.totalBudget && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.totalBudget}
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
                value={editForm.notes}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditProject(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Save changes
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

const Th = ({ children }) => (
  <th scope="col" className="px-4 py-3 text-xs font-semibold">
    {children}
  </th>
);

const Td = ({ children, className = "" }) => (
  <td className={`px-4 py-3 align-middle text-sm text-gray-800 ${className}`}>
    {children}
  </td>
);

const StatCard = ({ title, value, sub }) => (
  <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
      {title}
    </p>
    <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
    {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
  </div>
);

// Modal بالنص + scroll
const Modal = ({ children, onClose, title }) => (
  <div
    className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/30 px-4 py-6"
    onClick={onClose}
  >
    <div
      className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white shadow-xl max-h-[calc(100vh-3rem)] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 shrink-0">
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ×
        </button>
      </div>
      <div className="px-4 py-4 overflow-y-auto">{children}</div>
    </div>
  </div>
);

const Row = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p className="mt-0.5 text-sm text-gray-800">{value}</p>
  </div>
);

export default ProjectsPage;
