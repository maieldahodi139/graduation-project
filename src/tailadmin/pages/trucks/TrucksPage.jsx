// src/tailadmin/pages/trucks/TrucksPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const TRUCKS_STORAGE_KEY = "wt_trucks";

const initialTrucks = [
  {
    id: 1,
    truckNumber: "WT-001",
    plateNumber: "3-1234-90",
    capacityCups: 40,
    ownershipType: "UTILITY",
    ownerName: "CMWU",
    funder: "UNICEF",
    status: "ACTIVE",
    notes: "",
  },
  {
    id: 2,
    truckNumber: "WT-002",
    plateNumber: "3-5678-11",
    capacityCups: 35,
    ownershipType: "RENTED",
    ownerName: "Al-Salam Contractor",
    funder: "ICRC",
    status: "ACTIVE",
    notes: "",
  },
  {
    id: 3,
    truckNumber: "WT-003",
    plateNumber: "3-9999-22",
    capacityCups: 30,
    ownershipType: "DONOR",
    ownerName: "Qatar Charity",
    funder: "Qatar Charity",
    status: "UNDER_MAINTENANCE",
    notes: "Engine maintenance – expected back 2025-02-01",
  },
  {
    id: 4,
    truckNumber: "WT-004",
    plateNumber: "3-7777-33",
    capacityCups: 25,
    ownershipType: "UTILITY",
    ownerName: "CMWU",
    funder: "UNICEF",
    status: "INACTIVE",
    notes: "Temporarily out of service",
  },
];

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
  UNDER_MAINTENANCE: "bg-amber-100 text-amber-700 border border-amber-200",
};

const ownershipColors = {
  UTILITY: "bg-blue-100 text-blue-700 border border-blue-200",
  RENTED: "bg-purple-100 text-purple-700 border border-purple-200",
  DONOR: "bg-pink-100 text-pink-700 border border-pink-200",
};

const TrucksPage = () => {
  const [trucks, setTrucks] = useState(() => {
    try {
      const saved = localStorage.getItem(TRUCKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read trucks from storage", err);
    }

    localStorage.setItem(TRUCKS_STORAGE_KEY, JSON.stringify(initialTrucks));
    return initialTrucks;
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [ownershipFilter, setOwnershipFilter] = useState("ALL");

  const [viewTruck, setViewTruck] = useState(null);
  const [editTruck, setEditTruck] = useState(null);
  const [statusTruck, setStatusTruck] = useState(null);

  const [editForm, setEditForm] = useState({
    truckNumber: "",
    plateNumber: "",
    capacityCups: "",
    ownershipType: "UTILITY",
    ownerName: "",
    funder: "",
    status: "ACTIVE",
    notes: "",
  });
  const [editErrors, setEditErrors] = useState({});

  const [statusForm, setStatusForm] = useState({
    status: "ACTIVE",
    notes: "",
  });

  useEffect(() => {
    localStorage.setItem(TRUCKS_STORAGE_KEY, JSON.stringify(trucks));
  }, [trucks]);

  const filteredTrucks = useMemo(() => {
    return trucks.filter((truck) => {
      const text = search.toLowerCase();
      const matchesSearch =
        truck.truckNumber.toLowerCase().includes(text) ||
        truck.plateNumber.toLowerCase().includes(text) ||
        truck.ownerName.toLowerCase().includes(text) ||
        (truck.funder || "").toLowerCase().includes(text);

      const matchesStatus =
        statusFilter === "ALL" ? true : truck.status === statusFilter;

      const matchesOwnership =
        ownershipFilter === "ALL"
          ? true
          : truck.ownershipType === ownershipFilter;

      return matchesSearch && matchesStatus && matchesOwnership;
    });
  }, [trucks, search, statusFilter, ownershipFilter]);

  const totalTrucks = trucks.length;
  const activeCount = useMemo(
    () => trucks.filter((t) => t.status === "ACTIVE").length,
    [trucks]
  );
  const rentedCount = useMemo(
    () => trucks.filter((t) => t.ownershipType === "RENTED").length,
    [trucks]
  );
  const totalCapacity = useMemo(
    () => trucks.reduce((sum, t) => sum + Number(t.capacityCups || 0), 0),
    [trucks]
  );

  const openEditModal = (truck) => {
    setEditTruck(truck);
    setEditErrors({});
    setEditForm({
      truckNumber: truck.truckNumber,
      plateNumber: truck.plateNumber,
      capacityCups: truck.capacityCups.toString(),
      ownershipType: truck.ownershipType,
      ownerName: truck.ownerName,
      funder: truck.funder || "",
      status: truck.status,
      notes: truck.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateEdit = () => {
    const newErrors = {};

    if (!editForm.truckNumber.trim()) {
      newErrors.truckNumber = "Truck number is required";
    }

    if (!editForm.plateNumber.trim()) {
      newErrors.plateNumber = "Plate number is required";
    }

    if (!editForm.capacityCups.toString().trim()) {
      newErrors.capacityCups = "Capacity is required";
    } else if (isNaN(Number(editForm.capacityCups))) {
      newErrors.capacityCups = "Capacity must be a number";
    } else if (Number(editForm.capacityCups) <= 0) {
      newErrors.capacityCups = "Capacity must be > 0";
    }

    if (!editForm.ownerName.trim()) {
      newErrors.ownerName = "Owner / contractor name is required";
    }

    return newErrors;
  };

  const saveEditTruck = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setTrucks((prev) =>
      prev.map((t) =>
        t.id === editTruck.id
          ? {
              ...t,
              truckNumber: editForm.truckNumber.trim(),
              plateNumber: editForm.plateNumber.trim(),
              capacityCups: Number(editForm.capacityCups),
              ownershipType: editForm.ownershipType,
              ownerName: editForm.ownerName.trim(),
              funder: editForm.funder.trim() || "",
              status: editForm.status,
              notes: editForm.notes.trim() || "",
            }
          : t
      )
    );

    setEditTruck(null);
  };

  const openStatusModal = (truck) => {
    setStatusTruck(truck);
    setStatusForm({
      status: truck.status,
      notes: truck.notes || "",
    });
  };

  const handleStatusChange = (e) => {
    const { name, value } = e.target;
    setStatusForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveStatusChange = (e) => {
    e.preventDefault();
    if (!statusTruck) return;

    setTrucks((prev) =>
      prev.map((t) =>
        t.id === statusTruck.id
          ? {
              ...t,
              status: statusForm.status,
              notes: statusForm.notes.trim() || "",
            }
          : t
      )
    );

    setStatusTruck(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Trucks – Fleet Module
          </h1>
          <p className="text-sm text-gray-500">
            إدارة شاحنات نقل المياه: الملكية، السعة، الحالة التشغيلية، والممول.
          </p>
        </div>

        <Link
          to="/trucks/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Truck</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Trucks"
          value={totalTrucks}
          sub="All registered trucks"
        />
        <StatCard
          title="Active Trucks"
          value={activeCount}
          sub="Currently in service"
        />
        <StatCard
          title="Rented Trucks"
          value={rentedCount}
          sub="Under contractor rental"
        />
        <StatCard
          title="Total Capacity (cups)"
          value={totalCapacity}
          sub="Nominal per trip"
        />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by truck number, plate, owner, funder..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Status:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="ACTIVE">Active</option>
              <option value="UNDER_MAINTENANCE">Under Maintenance</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Ownership:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={ownershipFilter}
              onChange={(e) => setOwnershipFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="UTILITY">All</option>
              <option value="RENTED">Rented</option>
              <option value="DONOR">Donor</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
              <tr>
                <Th>Truck</Th>
                <Th>Plate</Th>
                <Th>Capacity (cups)</Th>
                <Th>Ownership</Th>
                <Th>Owner / Contractor</Th>
                <Th>Funder</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTrucks.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No trucks match the current filters.
                  </td>
                </tr>
              ) : (
                filteredTrucks.map((truck) => (
                  <tr key={truck.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {truck.truckNumber}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {truck.id.toString().padStart(3, "0")}
                        </span>
                      </div>
                    </Td>
                    <Td>{truck.plateNumber}</Td>
                    <Td>{truck.capacityCups}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${ownershipColors[truck.ownershipType]}`}
                      >
                        {truck.ownershipType}
                      </span>
                    </Td>
                    <Td>{truck.ownerName}</Td>
                    <Td>{truck.funder || "-"}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusColors[truck.status]}`}
                      >
                        {truck.status.replace("_", " ")}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewTruck(truck)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(truck)}
                        >
                          Edit
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-amber-400 text-amber-600 hover:bg-amber-50"
                          onClick={() => openStatusModal(truck)}
                        >
                          Status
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

      {viewTruck && (
        <Modal
          onClose={() => setViewTruck(null)}
          title={`Truck details – ${viewTruck.truckNumber}`}
        >
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Truck number" value={viewTruck.truckNumber} />
            <Row label="Plate number" value={viewTruck.plateNumber} />
            <Row
              label="Capacity (cups)"
              value={viewTruck.capacityCups.toString()}
            />
            <Row label="Ownership type" value={viewTruck.ownershipType} />
            <Row label="Owner / contractor" value={viewTruck.ownerName} />
            <Row label="Funder" value={viewTruck.funder || "-"} />
            <Row label="Status" value={viewTruck.status.replace("_", " ")} />

            {viewTruck.notes && (
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  {viewTruck.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {statusTruck && (
        <Modal
          onClose={() => setStatusTruck(null)}
          title={`Change status – ${statusTruck.truckNumber}`}
        >
          <form onSubmit={saveStatusChange} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Status
              </label>
              <select
                name="status"
                value={statusForm.status}
                onChange={handleStatusChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Notes (optional)
              </label>
              <textarea
                name="notes"
                rows={3}
                value={statusForm.notes}
                onChange={handleStatusChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Reason of maintenance / inactive status…"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusTruck(null)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-500"
              >
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editTruck && (
        <Modal
          onClose={() => setEditTruck(null)}
          title={`Edit truck – ${editTruck.truckNumber}`}
        >
          <form onSubmit={saveEditTruck} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Truck number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="truckNumber"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.truckNumber}
                onChange={handleEditChange}
              />
              {editErrors.truckNumber && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.truckNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Plate number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="plateNumber"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.plateNumber}
                onChange={handleEditChange}
              />
              {editErrors.plateNumber && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.plateNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Capacity (cups) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="capacityCups"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.capacityCups}
                onChange={handleEditChange}
              />
              {editErrors.capacityCups && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.capacityCups}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Ownership type
              </label>
              <select
                name="ownershipType"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.ownershipType}
                onChange={handleEditChange}
              >
                <option value="UTILITY">UTILITY</option>
                <option value="RENTED">RENTED</option>
                <option value="DONOR">DONOR</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Owner / contractor <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="ownerName"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.ownerName}
                onChange={handleEditChange}
              />
              {editErrors.ownerName && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.ownerName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Funder (optional)
              </label>
              <input
                type="text"
                name="funder"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.funder}
                onChange={handleEditChange}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Status
              </label>
              <select
                name="status"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.status}
                onChange={handleEditChange}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="UNDER_MAINTENANCE">UNDER_MAINTENANCE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Notes (optional)
              </label>
              <textarea
                name="notes"
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.notes}
                onChange={handleEditChange}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTruck(null)}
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

// ⬇⬇⬇ هنا التعديل المهم عالـ Modal عشان الـ Edit يكون ظاهر وكامل وفيه scroll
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

      {/* هنا بيضل فيه scroll لو المحتوى طويل */}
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

export default TrucksPage;
