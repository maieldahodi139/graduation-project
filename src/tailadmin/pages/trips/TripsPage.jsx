// src/tailadmin/pages/trips/TripsPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const TRIPS_STORAGE_KEY = "wt_trips";

const initialTrips = [
  {
    id: 1,
    tripCode: "TR-2025-0001",
    serviceDate: "2025-01-10",
    shift: "MORNING",
    governorate: "Gaza",
    area: "Sheikh Radwan",
    stationBranch: "Al-Saleh – Sheikh Radwan",
    truckNumber: "WT-001",
    driverName: "Ahmed Ali",
    cupsDelivered: 12000,
    kmDriven: 18,
    status: "COMPLETED",
    qualityTds: 250,
    qualityCl: 0.3,
    notes: "Normal delivery – schools package",
  },
  {
    id: 2,
    tripCode: "TR-2025-0002",
    serviceDate: "2025-01-10",
    shift: "EVENING",
    governorate: "Gaza",
    area: "Rimal",
    stationBranch: "Al-Amana – Rimal",
    truckNumber: "WT-002",
    driverName: "Mahmoud Saleh",
    cupsDelivered: 8000,
    kmDriven: 12,
    status: "IN_PROGRESS",
    qualityTds: null,
    qualityCl: null,
    notes: "Second round for households",
  },
  {
    id: 3,
    tripCode: "TR-2025-0003",
    serviceDate: "2025-01-11",
    shift: "MORNING",
    governorate: "Middle Area",
    area: "Nuseirat",
    stationBranch: "Al-Bassa – Middle Area",
    truckNumber: "WT-003",
    driverName: "Omar Hassan",
    cupsDelivered: 0,
    kmDriven: 0,
    status: "CANCELLED",
    qualityTds: null,
    qualityCl: null,
    notes: "Road closed – security restriction",
  },
  {
    id: 4,
    tripCode: "TR-2025-0004",
    serviceDate: "2025-01-11",
    shift: "MORNING",
    governorate: "Gaza",
    area: "Tel Al Hawa",
    stationBranch: "Al-Saleh – Tel Al Hawa",
    truckNumber: "WT-004",
    driverName: "Youssef N.",
    cupsDelivered: 15000,
    kmDriven: 20,
    status: "PLANNED",
    qualityTds: null,
    qualityCl: null,
    notes: "",
  },
];

const statusColors = {
  PLANNED: "bg-gray-100 text-gray-700 border border-gray-200",
  IN_PROGRESS: "bg-amber-100 text-amber-700 border border-amber-200",
  COMPLETED: "bg-green-100 text-green-700 border border-green-200",
  CANCELLED: "bg-red-100 text-red-700 border border-red-200",
};

const shiftColors = {
  MORNING: "bg-blue-100 text-blue-700 border border-blue-200",
  EVENING: "bg-purple-100 text-purple-700 border border-purple-200",
};

const TripsPage = () => {
  const [trips, setTrips] = useState(() => {
    try {
      const saved = localStorage.getItem(TRIPS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read trips from storage", err);
    }

    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(initialTrips));
    return initialTrips;
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [governorateFilter, setGovernorateFilter] = useState("ALL");

  const [viewTrip, setViewTrip] = useState(null);
  const [statusTrip, setStatusTrip] = useState(null);

  const [statusForm, setStatusForm] = useState({
    status: "PLANNED",
    notes: "",
  });

  useEffect(() => {
    localStorage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(trips));
  }, [trips]);

  const filteredTrips = useMemo(
    () =>
      trips.filter((trip) => {
        const text = search.toLowerCase();

        const matchesSearch =
          trip.tripCode.toLowerCase().includes(text) ||
          trip.truckNumber.toLowerCase().includes(text) ||
          trip.driverName.toLowerCase().includes(text) ||
          trip.stationBranch.toLowerCase().includes(text) ||
          (trip.area || "").toLowerCase().includes(text);

        const matchesStatus =
          statusFilter === "ALL" ? true : trip.status === statusFilter;

        const matchesGov =
          governorateFilter === "ALL"
            ? true
            : trip.governorate === governorateFilter;

        return matchesSearch && matchesStatus && matchesGov;
      }),
    [trips, search, statusFilter, governorateFilter]
  );

  const stats = {
    totalTrips: trips.length,
    completedTrips: trips.filter((t) => t.status === "COMPLETED").length,
    plannedTrips: trips.filter((t) => t.status === "PLANNED").length,
    totalDelivered: trips.reduce(
      (sum, t) => sum + Number(t.cupsDelivered || 0),
      0
    ),
  };

  const openStatusModal = (trip) => {
    setStatusTrip(trip);
    setStatusForm({
      status: trip.status,
      notes: trip.notes || "",
    });
  };

  const handleStatusChange = (e) => {
    const { name, value } = e.target;
    setStatusForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveStatusChange = (e) => {
    e.preventDefault();
    if (!statusTrip) return;

    setTrips((prev) =>
      prev.map((t) =>
        t.id === statusTrip.id
          ? { ...t, status: statusForm.status, notes: statusForm.notes.trim() }
          : t
      )
    );
    setStatusTrip(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Trips – Distribution Module
          </h1>
          <p className="text-sm text-gray-500">
            Manage operational water distribution trips: trucks, stations,
            quantities, and status.
          </p>
        </div>

        <Link
          to="/trips/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Trip</span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Trips"
          value={stats.totalTrips}
          sub="All recorded trips"
        />
        <StatCard
          title="Completed Trips"
          value={stats.completedTrips}
          sub="Successfully delivered"
        />
        <StatCard
          title="Planned Trips"
          value={stats.plannedTrips}
          sub="Upcoming / pending"
        />
        <StatCard
          title="Total Delivered (cups)"
          value={stats.totalDelivered}
          sub="Sum of all completed trips"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="flex items-center gap-2 w-full lg:max-w-sm">
          <input
            type="text"
            placeholder="Search by trip, truck, driver, station, area…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters group */}
        <div className="flex items-center gap-3 lg:justify-end">
          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Status:</span>
            <select
              className="w-[140px] rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* Governorate */}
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
                <Th>TRIP</Th>
                <Th>DATE / SHIFT</Th>
                <Th>TRUCK / DRIVER</Th>
                <Th>STATION BRANCH</Th>
                <Th>GOV / AREA</Th>
                <Th>DELIVERED (CUPS)</Th>
                <Th>STATUS</Th>
                <Th>ACTIONS</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTrips.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No trips match the current filters.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((trip) => (
                  <tr key={trip.id} className="hover:bg-gray-50">
                    {/* Trip code */}
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {trip.tripCode}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {trip.id.toString().padStart(4, "0")}
                        </span>
                      </div>
                    </Td>

                    {/* Date / shift */}
                    <Td>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-800">
                          {trip.serviceDate}
                        </span>
                        <span
                          className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            shiftColors[trip.shift]
                          }`}
                        >
                          {trip.shift}
                        </span>
                      </div>
                    </Td>

                    {/* Truck / driver */}
                    <Td>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900">
                          {trip.truckNumber}
                        </span>
                        <span className="text-xs text-gray-500">
                          {trip.driverName}
                        </span>
                      </div>
                    </Td>

                    {/* Station */}
                    <Td>{trip.stationBranch}</Td>

                    {/* Gov / area */}
                    <Td>
                      <div className="flex flex-col">
                        <span className="text-sm text-gray-800">
                          {trip.governorate}
                        </span>
                        <span className="text-xs text-gray-500">
                          {trip.area}
                        </span>
                      </div>
                    </Td>

                    {/* Delivered */}
                    <Td>{trip.cupsDelivered}</Td>

                    {/* Status */}
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          statusColors[trip.status]
                        }`}
                      >
                        {trip.status}
                      </span>
                    </Td>

                    {/* Actions */}
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewTrip(trip)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-amber-400 text-amber-600 hover:bg-amber-50"
                          onClick={() => openStatusModal(trip)}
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

      {/* View Modal */}
      {viewTrip && (
        <Modal
          onClose={() => setViewTrip(null)}
          title={`Trip details – ${viewTrip.tripCode}`}
        >
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Trip code" value={viewTrip.tripCode} />
            <Row label="Service date" value={viewTrip.serviceDate} />
            <Row label="Shift" value={viewTrip.shift} />
            <Row
              label="Truck / driver"
              value={`${viewTrip.truckNumber} – ${viewTrip.driverName}`}
            />
            <Row label="Station branch" value={viewTrip.stationBranch} />
            <Row
              label="Governorate / area"
              value={`${viewTrip.governorate} – ${viewTrip.area}`}
            />
            <Row
              label="Delivered quantity (cups)"
              value={viewTrip.cupsDelivered.toString()}
            />
            <Row label="KM driven" value={viewTrip.kmDriven.toString()} />
            <Row label="Status" value={viewTrip.status} />
            <Row
              label="Water quality (TDS)"
              value={
                viewTrip.qualityTds !== null &&
                viewTrip.qualityTds !== undefined
                  ? `${viewTrip.qualityTds} mg/L`
                  : "-"
              }
            />
            <Row
              label="Water quality (CL)"
              value={
                viewTrip.qualityCl !== null &&
                viewTrip.qualityCl !== undefined
                  ? `${viewTrip.qualityCl} mg/L`
                  : "-"
              }
            />
            {viewTrip.notes && (
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  {viewTrip.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Status Modal */}
      {statusTrip && (
        <Modal
          onClose={() => setStatusTrip(null)}
          title={`Change status – ${statusTrip.tripCode}`}
        >
          <form onSubmit={saveStatusChange} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Trip status
              </label>
              <select
                name="status"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={statusForm.status}
                onChange={handleStatusChange}
              >
                <option value="PLANNED">PLANNED</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Notes / reason (optional)
              </label>
              <textarea
                name="notes"
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={statusForm.notes}
                onChange={handleStatusChange}
                placeholder="Reason of cancellation, delay, or completion notes…"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusTrip(null)}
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
    </div>
  );
};

/* Helper components */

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

export default TripsPage;
