// src/tailadmin/pages/Drivers/DriversPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const DRIVERS_STORAGE_KEY = "wt_drivers";

// بيانات أولية (لو ما في إشي في localStorage)
const initialDrivers = [
  {
    id: 1,
    driverCode: "DR-001",
    name: "Ahmed Ali",
    phone: "0599000000",
    licenseType: "HEAVY",
    status: "ACTIVE",
    currentTruck: "WT-001",
    statusReason: null,
    statusNotes: "",
  },
  {
    id: 2,
    driverCode: "DR-002",
    name: "Sara Omar",
    phone: "0599111111",
    licenseType: "MEDIUM",
    status: "INACTIVE",
    currentTruck: null,
    statusReason: "LEAVE",
    statusNotes: "On sick leave until 2025-02-15",
  },
];

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
};

const licenseColors = {
  HEAVY: "bg-blue-100 text-blue-700 border border-blue-200",
  MEDIUM: "bg-purple-100 text-purple-700 border border-purple-200",
  LIGHT: "bg-pink-100 text-pink-700 border border-pink-200",
};

const statusReasonLabels = {
  LEAVE: "Leave (إجازة)",
  CONTRACT_ENDED: "Contract ended (انتهاء عقد)",
  STOPPED_WORKING: "Stopped working (توقف عن العمل)",
  REASSIGNED: "Reassigned (تغيير مكان العمل)",
};

const DriversPage = () => {
  // فورم التعديل (مودال edit)
  const [editDriver, setEditDriver] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    licenseType: "HEAVY",
    status: "ACTIVE",
    currentTruck: "",
  });
  const [editErrors, setEditErrors] = useState({});

  // تحميل من localStorage أو تخزين initialDrivers أول مرة
  const [drivers, setDrivers] = useState(() => {
    try {
      const saved = localStorage.getItem(DRIVERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read drivers from storage", err);
    }

    localStorage.setItem(
      DRIVERS_STORAGE_KEY,
      JSON.stringify(initialDrivers)
    );
    return initialDrivers;
  });

  // بقية الـ state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assignmentFilter, setAssignmentFilter] = useState("ALL");

  const [viewDriver, setViewDriver] = useState(null);
  const [statusDriver, setStatusDriver] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: "ACTIVE",
    reason: "",
    notes: "",
  });

  // أي تغيير على drivers ينحفظ في localStorage
  useEffect(() => {
    localStorage.setItem(DRIVERS_STORAGE_KEY, JSON.stringify(drivers));
  }, [drivers]);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((driver) => {
      const text = search.toLowerCase();
      const matchesSearch =
        driver.name.toLowerCase().includes(text) ||
        driver.phone.toLowerCase().includes(text) ||
        driver.driverCode.toLowerCase().includes(text) ||
        (driver.currentTruck || "").toLowerCase().includes(text);

      const matchesStatus =
        statusFilter === "ALL" ? true : driver.status === statusFilter;

      const matchesAssignment =
        assignmentFilter === "ALL"
          ? true
          : assignmentFilter === "ASSIGNED"
          ? !!driver.currentTruck
          : !driver.currentTruck;

      return matchesSearch && matchesStatus && matchesAssignment;
    });
  }, [drivers, search, statusFilter, assignmentFilter]);

  const totalDrivers = drivers.length;
  const activeCount = useMemo(
    () => drivers.filter((d) => d.status === "ACTIVE").length,
    [drivers]
  );
  const assignedCount = useMemo(
    () => drivers.filter((d) => !!d.currentTruck).length,
    [drivers]
  );
  const heavyCount = useMemo(
    () => drivers.filter((d) => d.licenseType === "HEAVY").length,
    [drivers]
  );

  // فتح مودال الحالة
  const openStatusModal = (driver) => {
    setStatusDriver(driver);
    setStatusForm({
      status: driver.status,
      reason: driver.statusReason || "",
      notes: driver.statusNotes || "",
    });
  };

  const handleStatusChange = (e) => {
    const { name, value } = e.target;
    setStatusForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveStatusChange = (e) => {
    e.preventDefault();
    if (!statusDriver) return;

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === statusDriver.id
          ? {
              ...d,
              status: statusForm.status,
              statusReason:
                statusForm.status === "INACTIVE" ? statusForm.reason : null,
              statusNotes:
                statusForm.status === "INACTIVE"
                  ? statusForm.notes.trim()
                  : "",
            }
          : d
      )
    );

    setStatusDriver(null);
  };

  // فتح مودال التعديل
  const openEditModal = (driver) => {
    setEditDriver(driver);
    setEditErrors({});
    setEditForm({
      name: driver.name,
      phone: driver.phone,
      licenseType: driver.licenseType,
      status: driver.status,
      currentTruck: driver.currentTruck || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateEdit = () => {
    const newErrors = {};

    if (!editForm.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!editForm.phone.trim()) {
      newErrors.phone = "Phone is required";
    } else if (!/^05[69]\d{7}$/.test(editForm.phone.trim())) {
      newErrors.phone = "Phone must start with 059/056 and be 10 digits";
    } else {
      const duplicate = drivers.some(
        (d) =>
          d.phone === editForm.phone.trim() && d.id !== editDriver.id
      );
      if (duplicate) {
        newErrors.phone =
          "This phone number already exists for another driver";
      }
    }

    return newErrors;
  };

  const saveEditDriver = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setDrivers((prev) =>
      prev.map((d) =>
        d.id === editDriver.id
          ? {
              ...d,
              name: editForm.name.trim(),
              phone: editForm.phone.trim(),
              licenseType: editForm.licenseType,
              status: editForm.status,
              currentTruck: editForm.currentTruck.trim() || null,
            }
          : d
      )
    );

    setEditDriver(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* الهيدر + زر Add */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Drivers – Staff Module
          </h1>
          <p className="text-sm text-gray-500">
            إدارة بيانات السائقين، الحالة التشغيلية وربطهم بالشاحنات.
          </p>
        </div>

        <Link
          to="/drivers/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Driver</span>
        </Link>
      </div>

      {/* كروت إحصائية */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Drivers"
          value={totalDrivers}
          sub="All registered drivers"
        />
        <StatCard
          title="Active Drivers"
          value={activeCount}
          sub="Currently available"
        />
        <StatCard
          title="Assigned to Trucks"
          value={assignedCount}
          sub="Linked to a truck"
        />
        <StatCard
          title="Heavy License"
          value={heavyCount}
          sub="HEAVY license drivers"
        />
      </div>

      {/* بحث + فلاتر */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by name, code, phone, truck..."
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
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Assignment:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="ASSIGNED">Assigned to truck</option>
              <option value="UNASSIGNED">Without truck</option>
            </select>
          </div>
        </div>
      </div>

      {/* الجدول */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
              <tr>
                <Th>Driver</Th>
                <Th>Code</Th>
                <Th>Phone</Th>
                <Th>License</Th>
                <Th>Current Truck</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No drivers match the current filters.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((driver) => (
                  <tr key={driver.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {driver.name}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {driver.id.toString().padStart(3, "0")}
                        </span>
                      </div>
                    </Td>
                    <Td className="font-mono text-xs text-gray-700">
                      {driver.driverCode}
                    </Td>
                    <Td>{driver.phone}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${licenseColors[driver.licenseType]}`}
                      >
                        {driver.licenseType}
                      </span>
                    </Td>
                    <Td>{driver.currentTruck || "-"}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusColors[driver.status]}`}
                      >
                        {driver.status}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewDriver(driver)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(driver)}
                        >
                          Edit
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-amber-400 text-amber-600 hover:bg-amber-50"
                          onClick={() => openStatusModal(driver)}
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

      {/* Modal View */}
      {viewDriver && (
        <Modal onClose={() => setViewDriver(null)} title="Driver details">
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Name" value={viewDriver.name} />
            <Row label="Code" value={viewDriver.driverCode} />
            <Row label="Phone" value={viewDriver.phone} />
            <Row label="License type" value={viewDriver.licenseType} />
            <Row
              label="Current truck"
              value={viewDriver.currentTruck || "-"}
            />
            <Row label="Status" value={viewDriver.status} />

            {viewDriver.status === "INACTIVE" && (
              <>
                <Row
                  label="Inactive reason"
                  value={
                    statusReasonLabels[viewDriver.statusReason] || "Not set"
                  }
                />
                {viewDriver.statusNotes && (
                  <div>
                    <p className="text-xs font-medium text-gray-500">
                      Remarks
                    </p>
                    <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                      {viewDriver.statusNotes}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </Modal>
      )}

      {/* Modal Status */}
      {statusDriver && (
        <Modal
          onClose={() => setStatusDriver(null)}
          title={`Change status – ${statusDriver.name}`}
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
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            {statusForm.status === "INACTIVE" && (
              <>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Inactive reason
                  </label>
                  <select
                    name="reason"
                    value={statusForm.reason}
                    onChange={handleStatusChange}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select reason…</option>
                    <option value="LEAVE">Leave (إجازة)</option>
                    <option value="CONTRACT_ENDED">
                      Contract ended (انتهاء عقد)
                    </option>
                    <option value="STOPPED_WORKING">
                      Stopped working (توقف عن العمل)
                    </option>
                    <option value="REASSIGNED">
                      Reassigned (تغيير مكان العمل)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Remarks (optional)
                  </label>
                  <textarea
                    name="notes"
                    rows={3}
                    value={statusForm.notes}
                    onChange={handleStatusChange}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g. Sick leave until 2025-02-15"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusDriver(null)}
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

      {/* Modal Edit */}
      {editDriver && (
        <Modal
          onClose={() => setEditDriver(null)}
          title={`Edit driver – ${editDriver.name}`}
        >
          <form onSubmit={saveEditDriver} className="space-y-4 text-sm">
            {/* الاسم */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Full name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.name}
                onChange={handleEditChange}
              />
              {editErrors.name && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.name}
                </p>
              )}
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
                value={editForm.phone}
                onChange={handleEditChange}
              />
              {editErrors.phone && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.phone}
                </p>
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
                value={editForm.licenseType}
                onChange={handleEditChange}
              >
                <option value="HEAVY">HEAVY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="LIGHT">LIGHT</option>
              </select>
            </div>

            {/* الشاحنة الحالية */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Current truck (optional)
              </label>
              <input
                type="text"
                name="currentTruck"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.currentTruck}
                onChange={handleEditChange}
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
                value={editForm.status}
                onChange={handleEditChange}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditDriver(null)}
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
  <th scope="col" className="px-4 py-3 text-xs font-semibold">{children}</th>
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
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20 px-4">
    <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <h2 className="text-sm font-semibold text-gray-800">{title}</h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          ×
        </button>
      </div>
      <div className="px-4 py-4">{children}</div>
    </div>
  </div>
);

const Row = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p className="mt-0.5 text-sm text-gray-800">{value}</p>
  </div>
);

export default DriversPage;