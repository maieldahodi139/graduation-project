// src/tailadmin/pages/Workers/WorkersPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const WORKERS_STORAGE_KEY = "wt_workers";

// بيانات أولية (لو ما في إشي في localStorage)
const initialWorkers = [
  {
    id: 1,
    workerCode: "WK-001",
    name: "Omar Yassin",
    phone: "0599333333",
    role: "WORKER",
    status: "ACTIVE",
    currentAssignment: "WT-001 – Filling & hose support",
    statusReason: null,
    statusNotes: "",
  },
  {
    id: 2,
    workerCode: "WK-002",
    name: "Lina Saad",
    phone: "0599444444",
    role: "WORKER",
    status: "INACTIVE",
    currentAssignment: null,
    statusReason: "LEAVE",
    statusNotes: "On maternity leave until 2025-06-01",
  },
];

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
};

const statusReasonLabels = {
  LEAVE: "Leave (إجازة)",
  CONTRACT_ENDED: "Contract ended (انتهاء عقد)",
  STOPPED_WORKING: "Stopped working (توقف عن العمل)",
  REASSIGNED: "Reassigned (تغيير مكان العمل)",
};

const WorkersPage = () => {
  // state الأساسي
  const [workers, setWorkers] = useState(() => {
    try {
      const saved = localStorage.getItem(WORKERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read workers from storage", err);
    }

    localStorage.setItem(
      WORKERS_STORAGE_KEY,
      JSON.stringify(initialWorkers)
    );
    return initialWorkers;
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assignmentFilter, setAssignmentFilter] = useState("ALL");

  // مودالات
  const [viewWorker, setViewWorker] = useState(null);
  const [statusWorker, setStatusWorker] = useState(null);
  const [editWorker, setEditWorker] = useState(null);

  // فورم حالة العامل
  const [statusForm, setStatusForm] = useState({
    status: "ACTIVE",
    reason: "",
    notes: "",
  });

  // فورم التعديل
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    status: "ACTIVE",
    currentAssignment: "",
  });
  const [editErrors, setEditErrors] = useState({});

  // حفظ أي تعديل في localStorage
  useEffect(() => {
    localStorage.setItem(WORKERS_STORAGE_KEY, JSON.stringify(workers));
  }, [workers]);

  const filteredWorkers = useMemo(() => {
    return workers.filter((worker) => {
      const text = search.toLowerCase();
      const matchesSearch =
        worker.name.toLowerCase().includes(text) ||
        worker.phone.toLowerCase().includes(text) ||
        worker.workerCode.toLowerCase().includes(text) ||
        (worker.currentAssignment || "").toLowerCase().includes(text);

      const matchesStatus =
        statusFilter === "ALL" ? true : worker.status === statusFilter;

      const matchesAssignment =
        assignmentFilter === "ALL"
          ? true
          : assignmentFilter === "ASSIGNED"
          ? !!worker.currentAssignment
          : !worker.currentAssignment;

      return matchesSearch && matchesStatus && matchesAssignment;
    });
  }, [workers, search, statusFilter, assignmentFilter]);

  const totalWorkers = workers.length;
  const activeCount = useMemo(
    () => workers.filter((w) => w.status === "ACTIVE").length,
    [workers]
  );
  const assignedCount = useMemo(
    () => workers.filter((w) => !!w.currentAssignment).length,
    [workers]
  );
  const inactiveCount = useMemo(
    () => workers.filter((w) => w.status === "INACTIVE").length,
    [workers]
  );

  // فتح مودال الحالة
  const openStatusModal = (worker) => {
    setStatusWorker(worker);
    setStatusForm({
      status: worker.status,
      reason: worker.statusReason || "",
      notes: worker.statusNotes || "",
    });
  };

  const handleStatusChange = (e) => {
    const { name, value } = e.target;
    setStatusForm((prev) => ({ ...prev, [name]: value }));
  };

  const saveStatusChange = (e) => {
    e.preventDefault();
    if (!statusWorker) return;

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === statusWorker.id
          ? {
              ...w,
              status: statusForm.status,
              statusReason:
                statusForm.status === "INACTIVE" ? statusForm.reason : null,
              statusNotes:
                statusForm.status === "INACTIVE"
                  ? statusForm.notes.trim()
                  : "",
            }
          : w
      )
    );

    setStatusWorker(null);
  };

  // فتح مودال التعديل
  const openEditModal = (worker) => {
    setEditWorker(worker);
    setEditErrors({});
    setEditForm({
      name: worker.name,
      phone: worker.phone,
      status: worker.status,
      currentAssignment: worker.currentAssignment || "",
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
      // منع تكرار رقم الجوال لعامل آخر
      const duplicate = workers.some(
        (w) =>
          w.phone === editForm.phone.trim() && w.id !== editWorker.id
      );
      if (duplicate) {
        newErrors.phone =
          "This phone number already exists for another worker";
      }
    }

    return newErrors;
  };

  const saveEditWorker = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setWorkers((prev) =>
      prev.map((w) =>
        w.id === editWorker.id
          ? {
              ...w,
              name: editForm.name.trim(),
              phone: editForm.phone.trim(),
              status: editForm.status,
              currentAssignment:
                editForm.currentAssignment.trim() || null,
            }
          : w
      )
    );

    setEditWorker(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* الهيدر + زر Add */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Workers – Staff Module
          </h1>
          <p className="text-sm text-gray-500">
            إدارة بيانات العاملين، الحالة التشغيلية وربطهم بالمهام/الشاحنات.
          </p>
        </div>

        <Link
          to="/workers/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Worker</span>
        </Link>
      </div>

      {/* كروت إحصائية */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Workers"
          value={totalWorkers}
          sub="All registered workers"
        />
        <StatCard
          title="Active Workers"
          value={activeCount}
          sub="Currently available"
        />
        <StatCard
          title="Assigned"
          value={assignedCount}
          sub="Linked to task/truck"
        />
        <StatCard
          title="Inactive"
          value={inactiveCount}
          sub="On leave / inactive"
        />
      </div>

      {/* بحث + فلاتر */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by name, code, phone, assignment..."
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
              <option value="ASSIGNED">Assigned</option>
              <option value="UNASSIGNED">Unassigned</option>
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
                <Th>Worker</Th>
                <Th>Code</Th>
                <Th>Phone</Th>
                <Th>Current Assignment</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredWorkers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No workers match the current filters.
                  </td>
                </tr>
              ) : (
                filteredWorkers.map((worker) => (
                  <tr key={worker.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {worker.name}
                        </span>
                        <span className="text-xs text-gray-400">
                          ID: {worker.id.toString().padStart(3, "0")}
                        </span>
                      </div>
                    </Td>
                    <Td className="font-mono text-xs text-gray-700">
                      {worker.workerCode}
                    </Td>
                    <Td>{worker.phone}</Td>
                    <Td>{worker.currentAssignment || "-"}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusColors[worker.status]}`}
                      >
                        {worker.status}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewWorker(worker)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(worker)}
                        >
                          Edit
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-amber-400 text-amber-600 hover:bg-amber-50"
                          onClick={() => openStatusModal(worker)}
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
      {viewWorker && (
        <Modal onClose={() => setViewWorker(null)} title="Worker details">
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Name" value={viewWorker.name} />
            <Row label="Code" value={viewWorker.workerCode} />
            <Row label="Phone" value={viewWorker.phone} />
            <Row label="Role" value={viewWorker.role} />
            <Row
              label="Current assignment"
              value={viewWorker.currentAssignment || "-"}
            />
            <Row label="Status" value={viewWorker.status} />

            {viewWorker.status === "INACTIVE" && (
              <>
                <Row
                  label="Inactive reason"
                  value={
                    statusReasonLabels[viewWorker.statusReason] ||
                    "Not set"
                  }
                />
                {viewWorker.statusNotes && (
                  <div>
                    <p className="text-xs font-medium text-gray-500">
                      Remarks
                    </p>
                    <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                      {viewWorker.statusNotes}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </Modal>
      )}

      {/* Modal Status */}
      {statusWorker && (
        <Modal
          onClose={() => setStatusWorker(null)}
          title={`Change status – ${statusWorker.name}`}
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
                    placeholder="e.g. On leave until 2025-06-01"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStatusWorker(null)}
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
      {editWorker && (
        <Modal
          onClose={() => setEditWorker(null)}
          title={`Edit worker – ${editWorker.name}`}
        >
          <form onSubmit={saveEditWorker} className="space-y-4 text-sm">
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

            {/* المهمة الحالية */}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Current assignment (optional)
              </label>
              <input
                type="text"
                name="currentAssignment"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                value={editForm.currentAssignment}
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
                onClick={() => setEditWorker(null)}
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

export default WorkersPage;
