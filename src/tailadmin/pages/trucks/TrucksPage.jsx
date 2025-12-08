// src/pages/trucks/TrucksPage.jsx
import React, { useMemo, useState } from "react";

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
  },
];

const statusColors = {
  ACTIVE: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  INACTIVE: "bg-gray-500/15 text-gray-300 border border-gray-500/30",
  UNDER_MAINTENANCE:
    "bg-amber-500/15 text-amber-300 border border-amber-500/30",
};

const ownershipColors = {
  UTILITY: "bg-blue-500/15 text-blue-300 border border-blue-500/30",
  RENTED: "bg-purple-500/15 text-purple-300 border border-purple-500/30",
  DONOR: "bg-pink-500/15 text-pink-300 border border-pink-500/30",
};

const TrucksPage = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredTrucks = useMemo(() => {
    return initialTrucks.filter((truck) => {
      const matchesSearch =
        truck.truckNumber.toLowerCase().includes(search.toLowerCase()) ||
        truck.plateNumber.toLowerCase().includes(search.toLowerCase()) ||
        truck.ownerName.toLowerCase().includes(search.toLowerCase()) ||
        (truck.funder || "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ? true : truck.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalCapacity = useMemo(
    () => initialTrucks.reduce((sum, t) => sum + t.capacityCups, 0),
    []
  );

  const activeCount = useMemo(
    () => initialTrucks.filter((t) => t.status === "ACTIVE").length,
    []
  );

  const rentedCount = useMemo(
    () => initialTrucks.filter((t) => t.ownershipType === "RENTED").length,
    []
  );

  return (
    <div className="space-y-6">
      {/* العنوان + زر إضافة (لاحقاً نربطه بمودال) */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-100">
            Trucks – Fleet Module
          </h1>
          <p className="text-sm text-gray-400">
            إدارة شاحنات نقل المياه: الملكية، السعة، الحالة التشغيلية، والممول.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Truck</span>
        </button>
      </div>

      {/* كروت إحصائية بسيطة */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Trucks"
          value={initialTrucks.length}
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

      {/* بحث + فلتر الحالة */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by truck number, plate, owner, funder..."
            className="w-full rounded-lg border border-gray-700 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Status:</span>
          <select
            className="rounded-lg border border-gray-700 bg-gray-900/60 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All</option>
            <option value="ACTIVE">Active</option>
            <option value="UNDER_MAINTENANCE">Under Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* الجدول */}
      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-950/60 shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-900/80 text-gray-400 text-xs uppercase tracking-wide">
              <tr>
                <Th>Truck</Th>
                <Th>Plate</Th>
                <Th>Capacity (cups)</Th>
                <Th>Ownership</Th>
                <Th>Owner / Contractor</Th>
                <Th>Funder</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredTrucks.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No trucks match the current filters.
                  </td>
                </tr>
              ) : (
                filteredTrucks.map((truck) => (
                  <tr
                    key={truck.id}
                    className="hover:bg-gray-900/60 transition-colors"
                  >
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-100">
                          {truck.truckNumber}
                        </span>
                        <span className="text-xs text-gray-500">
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
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Th = ({ children }) => (
  <th scope="col" className="px-4 py-3 text-xs font-semibold">
    {children}
  </th>
);

const Td = ({ children }) => (
  <td className="px-4 py-3 align-middle text-sm text-gray-200">{children}</td>
);

const StatCard = ({ title, value, sub }) => (
  <div className="rounded-xl border border-gray-800 bg-gray-950/70 px-4 py-3 shadow-sm">
    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">
      {title}
    </p>
    <p className="mt-1 text-2xl font-semibold text-gray-50">{value}</p>
    {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
  </div>
);

export default TrucksPage;
