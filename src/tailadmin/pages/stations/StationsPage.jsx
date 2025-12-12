// src/tailadmin/pages/stations/StationsPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const STATIONS_STORAGE_KEY = "wt_stations";

const initialStations = [
  {
    id: 1,
    parentName: "Al-Saleh Station",
    branchName: "Al-Saleh – Sheikh Radwan",
    governorate: "Gaza",
    area: "Sheikh Radwan",
    ownershipType: "OWNED",
    dailyCapacityCups: 25000,
    status: "ACTIVE",
    latitude: 31.535,
    longitude: 34.47,
    notes: "",
  },
  {
    id: 2,
    parentName: "Al-Amana Station",
    branchName: "Al-Amana – Rimal",
    governorate: "Gaza",
    area: "Rimal",
    ownershipType: "CONTRACTED",
    dailyCapacityCups: 15000,
    status: "MAINTENANCE",
    latitude: 31.52,
    longitude: 34.45,
    notes: "Pump maintenance – evening shift only",
  },
  {
    id: 3,
    parentName: "Al-Bassa Station",
    branchName: "Al-Bassa – Middle Area",
    governorate: "Middle Area",
    area: "Nuseirat",
    ownershipType: "CONTRACTED",
    dailyCapacityCups: 18000,
    status: "DAMAGED",
    latitude: 31.44,
    longitude: 34.39,
    notes: "Damaged – blocked from trips",
  },
  {
    id: 4,
    parentName: "Al-Saleh Station",
    branchName: "Al-Saleh – Tel Al Hawa",
    governorate: "Gaza",
    area: "Tel Al Hawa",
    ownershipType: "OWNED",
    dailyCapacityCups: 0,
    status: "INACTIVE",
    latitude: 31.5,
    longitude: 34.44,
    notes: "Temporarily closed",
  },
];

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  MAINTENANCE: "bg-amber-100 text-amber-700 border border-amber-200",
  DAMAGED: "bg-red-100 text-red-700 border border-red-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
};

const ownershipColors = {
  OWNED: "bg-blue-100 text-blue-700 border border-blue-200",
  CONTRACTED: "bg-purple-100 text-purple-700 border border-purple-200",
};

const StationsPage = () => {
  const [stations, setStations] = useState(() => {
    try {
      const saved = localStorage.getItem(STATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {
      console.error("Failed to read stations from storage", err);
    }

    localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(initialStations));
    return initialStations;
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");
  const [governorateFilter, setGovernorateFilter] = useState("ALL");

  const [viewBranch, setViewBranch] = useState(null);
  const [editBranch, setEditBranch] = useState(null);

  const [editForm, setEditForm] = useState({
    parentName: "",
    branchName: "",
    governorate: "",
    area: "",
    dailyCapacityCups: "",
    ownershipType: "OWNED",
    status: "ACTIVE",
    latitude: "",
    longitude: "",
    notes: "",
  });

  const [editErrors, setEditErrors] = useState({});

  useEffect(() => {
    localStorage.setItem(STATIONS_STORAGE_KEY, JSON.stringify(stations));
  }, [stations]);

  const filteredStations = useMemo(() => {
    return stations.filter((s) => {
      const text = search.toLowerCase();

      const matchesSearch =
        s.parentName.toLowerCase().includes(text) ||
        s.branchName.toLowerCase().includes(text) ||
        (s.area || "").toLowerCase().includes(text) ||
        (s.governorate || "").toLowerCase().includes(text);

      const matchesStatus =
        statusFilter === "ALL" ? true : s.status === statusFilter;

      const matchesOwnership =
        ownershipFilter === "ALL" ? true : s.ownershipType === ownershipFilter;

      const matchesGov =
        governorateFilter === "ALL"
          ? true
          : s.governorate === governorateFilter;

      return matchesSearch && matchesStatus && matchesOwnership && matchesGov;
    });
  }, [stations, search, statusFilter, ownershipFilter, governorateFilter]);

  const stats = useMemo(() => {
    const totalBranches = stations.length;
    const activeBranches = stations.filter((s) => s.status === "ACTIVE").length;
    const contractedBranches = stations.filter(
      (s) => s.ownershipType === "CONTRACTED"
    ).length;
    const totalCapacity = stations.reduce(
      (sum, s) => sum + Number(s.dailyCapacityCups || 0),
      0
    );

    return { totalBranches, activeBranches, contractedBranches, totalCapacity };
  }, [stations]);

  const openEditModal = (branch) => {
    setEditErrors({});
    setEditBranch(branch);
    setEditForm({
      parentName: branch.parentName,
      branchName: branch.branchName,
      governorate: branch.governorate,
      area: branch.area || "",
      dailyCapacityCups: branch.dailyCapacityCups?.toString() ?? "",
      ownershipType: branch.ownershipType,
      status: branch.status,
      latitude:
        branch.latitude === null || branch.latitude === undefined
          ? ""
          : branch.latitude.toString(),
      longitude:
        branch.longitude === null || branch.longitude === undefined
          ? ""
          : branch.longitude.toString(),
      notes: branch.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateEdit = () => {
    const newErrors = {};

    if (!editForm.parentName.trim())
      newErrors.parentName = "Parent station name is required";
    if (!editForm.branchName.trim())
      newErrors.branchName = "Branch name is required";
    if (!editForm.governorate.trim())
      newErrors.governorate = "Governorate is required";

    if (editForm.dailyCapacityCups.toString().trim() === "") {
      newErrors.dailyCapacityCups = "Daily capacity is required";
    } else if (isNaN(Number(editForm.dailyCapacityCups))) {
      newErrors.dailyCapacityCups = "Daily capacity must be a number";
    } else if (Number(editForm.dailyCapacityCups) < 0) {
      newErrors.dailyCapacityCups = "Daily capacity must be ≥ 0";
    }

    if (editForm.latitude !== "" && isNaN(Number(editForm.latitude))) {
      newErrors.latitude = "Latitude must be a number";
    }
    if (editForm.longitude !== "" && isNaN(Number(editForm.longitude))) {
      newErrors.longitude = "Longitude must be a number";
    }

    return newErrors;
  };

  const saveEditBranch = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setStations((prev) =>
      prev.map((s) =>
        s.id === editBranch.id
          ? {
              ...s,
              parentName: editForm.parentName.trim(),
              branchName: editForm.branchName.trim(),
              governorate: editForm.governorate,
              area: editForm.area.trim(),
              dailyCapacityCups: Number(editForm.dailyCapacityCups),
              ownershipType: editForm.ownershipType,
              status: editForm.status,
              latitude: editForm.latitude === "" ? null : Number(editForm.latitude),
              longitude:
                editForm.longitude === "" ? null : Number(editForm.longitude),
              notes: editForm.notes.trim(),
            }
          : s
      )
    );

    setEditBranch(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Stations – Desalination Module
          </h1>
          <p className="text-sm text-gray-500">
            Manage desalination stations and branches: capacity, status, and
            ownership.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/stations/add-parent"
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 transition-colors"
          >
            <span className="text-lg leading-none">＋</span>
            <span>Add Parent Station</span>
          </Link>

          <Link
            to="/stations/add-branch"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
          >
            <span className="text-lg leading-none">＋</span>
            <span>Add Branch</span>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Branches"
          value={stats.totalBranches}
          sub="All registered branches"
        />
        <StatCard
          title="Active Branches"
          value={stats.activeBranches}
          sub="Available for trips"
        />
        <StatCard
          title="Contracted Branches"
          value={stats.contractedBranches}
          sub="Under external contracts"
        />
        <StatCard
          title="Total Capacity (cups)"
          value={stats.totalCapacity}
          sub="Daily nominal capacity"
        />
      </div>

      {/* Filters (like trucks) */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="flex items-center gap-2 w-full lg:max-w-sm">
          <input
            type="text"
            placeholder="Search by station, branch, area, governorate..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 lg:justify-end">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Status:</span>
            <select
              className="w-[140px] rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="DAMAGED">Damaged</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Ownership:</span>
            <select
              className="w-[140px] rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="OWNED">Owned</option>
              <option value="CONTRACTED">Contracted</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Governorate:</span>
            <select
              className="w-[140px] rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={governorateFilter}
              onChange={(e) => setGovernorateFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="Gaza">Gaza</option>
              <option value="North Gaza">North Gaza</option>
              <option value="Middle Area">Middle Area</option>
              <option value="Khan Younis">Khan Younis</option>
              <option value="Rafah">Rafah</option>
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
                <Th>Parent station</Th>
                <Th>Branch</Th>
                <Th>Governorate</Th>
                <Th>Area</Th>
                <Th>Capacity (cups)</Th>
                <Th>Ownership</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredStations.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No branches match the current filters.
                  </td>
                </tr>
              ) : (
                filteredStations.map((branch) => (
                  <tr key={branch.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {branch.parentName}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {branch.id.toString().padStart(3, "0")}
                        </span>
                      </div>
                    </Td>

                    <Td>{branch.branchName}</Td>
                    <Td>{branch.governorate}</Td>
                    <Td>{branch.area || "-"}</Td>
                    <Td>{branch.dailyCapacityCups}</Td>

                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          ownershipColors[branch.ownershipType]
                        }`}
                      >
                        {branch.ownershipType}
                      </span>
                    </Td>

                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          statusColors[branch.status]
                        }`}
                      >
                        {branch.status}
                      </span>
                    </Td>

                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewBranch(branch)}
                        >
                          View
                        </button>

                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(branch)}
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
      {viewBranch && (
        <Modal
          onClose={() => setViewBranch(null)}
          title={`Branch details – ${viewBranch.branchName}`}
        >
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Parent station" value={viewBranch.parentName} />
            <Row label="Branch name" value={viewBranch.branchName} />
            <Row label="Governorate" value={viewBranch.governorate} />
            <Row label="Area" value={viewBranch.area || "-"} />
            <Row
              label="Daily capacity (cups)"
              value={viewBranch.dailyCapacityCups.toString()}
            />
            <Row label="Ownership type" value={viewBranch.ownershipType} />
            <Row label="Status" value={viewBranch.status} />
            <Row
              label="Latitude"
              value={
                viewBranch.latitude === null || viewBranch.latitude === undefined
                  ? "-"
                  : viewBranch.latitude.toString()
              }
            />
            <Row
              label="Longitude"
              value={
                viewBranch.longitude === null ||
                viewBranch.longitude === undefined
                  ? "-"
                  : viewBranch.longitude.toString()
              }
            />

            {viewBranch.notes && (
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  {viewBranch.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editBranch && (
        <Modal
          onClose={() => setEditBranch(null)}
          title={`Edit branch – ${editBranch.branchName}`}
        >
          <form onSubmit={saveEditBranch} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Parent station <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="parentName"
                value={editForm.parentName}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {editErrors.parentName && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.parentName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Branch name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="branchName"
                value={editForm.branchName}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {editErrors.branchName && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.branchName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Governorate <span className="text-red-500">*</span>
                </label>
                <select
                  name="governorate"
                  value={editForm.governorate}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select governorate</option>
                  <option value="Gaza">Gaza</option>
                  <option value="North Gaza">North Gaza</option>
                  <option value="Middle Area">Middle Area</option>
                  <option value="Khan Younis">Khan Younis</option>
                  <option value="Rafah">Rafah</option>
                </select>
                {editErrors.governorate && (
                  <p className="mt-1 text-xs text-red-500">
                    {editErrors.governorate}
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
                  value={editForm.area}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Neighborhood / area"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Daily capacity (cups) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="dailyCapacityCups"
                value={editForm.dailyCapacityCups}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
              {editErrors.dailyCapacityCups && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.dailyCapacityCups}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Ownership type
                </label>
                <select
                  name="ownershipType"
                  value={editForm.ownershipType}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="OWNED">OWNED</option>
                  <option value="CONTRACTED">CONTRACTED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                  <option value="DAMAGED">DAMAGED</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  name="latitude"
                  value={editForm.latitude}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Optional"
                />
                {editErrors.latitude && (
                  <p className="mt-1 text-xs text-red-500">
                    {editErrors.latitude}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.000001"
                  name="longitude"
                  value={editForm.longitude}
                  onChange={handleEditChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Optional"
                />
                {editErrors.longitude && (
                  <p className="mt-1 text-xs text-red-500">
                    {editErrors.longitude}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Notes (optional)
              </label>
              <textarea
                name="notes"
                rows={3}
                value={editForm.notes}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditBranch(null)}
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

/* helpers */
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

const Modal = ({ children, onClose, title }) => (
  <div
    className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/30 px-4 py-6"
    onClick={onClose}
  >
    <div
      className="w-full max-w-lg rounded-xl border border-gray-200 bg-white shadow-xl max-h-[calc(100vh-3rem)] flex flex-col"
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

export default StationsPage;
