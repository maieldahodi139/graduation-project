// src/tailadmin/pages/donors/DonorsPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

const DONORS_STORAGE_KEY = "wt_donors";

const initialDonors = [
  {
    id: 1,
    name: "UNICEF",
    donorType: "INGO",
    contactEmail: "info@unicef.org",
    phone: "+970-59-0000001",
    status: "ACTIVE",
    notes: "Core funding for truck fleet and water quality.",
  },
  {
    id: 2,
    name: "Qatar Charity",
    donorType: "NGO",
    contactEmail: "projects@qcharity.org",
    phone: "+970-59-0000002",
    status: "ACTIVE",
    notes: "Area-focused projects in Middle Area.",
  },
  {
    id: 3,
    name: "Municipality of Gaza",
    donorType: "Municipality",
    contactEmail: "support@gaza-mun.ps",
    phone: "+970-59-0000003",
    status: "INACTIVE",
    notes: "Old framework agreement – currently inactive.",
  },
];

const typeColors = {
  INGO: "bg-blue-100 text-blue-700 border border-blue-200",
  NGO: "bg-purple-100 text-purple-700 border border-purple-200",
  Government: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  Municipality: "bg-amber-100 text-amber-700 border border-amber-200",
  Private: "bg-pink-100 text-pink-700 border border-pink-200",
};

const statusColors = {
  ACTIVE: "bg-green-100 text-green-700 border border-green-200",
  INACTIVE: "bg-gray-100 text-gray-700 border border-gray-200",
};

const DonorsPage = () => {
  // تحميل البيانات من localStorage أو استخدام initialDonors أول مرة
  const [donors, setDonors] = useState(() => {
    try {
      const saved = localStorage.getItem(DONORS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read donors from storage", err);
    }
    localStorage.setItem(DONORS_STORAGE_KEY, JSON.stringify(initialDonors));
    return initialDonors;
  });

  // بحث وفلاتر
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // مودالات
  const [viewDonor, setViewDonor] = useState(null);
  const [editDonor, setEditDonor] = useState(null);

  // فورم التعديل
  const [editForm, setEditForm] = useState({
    name: "",
    donorType: "INGO",
    contactEmail: "",
    phone: "",
    status: "ACTIVE",
    notes: "",
  });
  const [editErrors, setEditErrors] = useState({});

  // أي تعديل على donors نحفظه في localStorage
  useEffect(() => {
    localStorage.setItem(DONORS_STORAGE_KEY, JSON.stringify(donors));
  }, [donors]);

  // تصفية الممولين حسب البحث والفلاتر
  const filteredDonors = useMemo(() => {
    const text = search.toLowerCase();

    return donors.filter((d) => {
      const matchesSearch =
        d.name.toLowerCase().includes(text) ||
        (d.donorType || "").toLowerCase().includes(text) ||
        (d.contactEmail || "").toLowerCase().includes(text);

      const matchesType =
        typeFilter === "ALL" ? true : d.donorType === typeFilter;

      const matchesStatus =
        statusFilter === "ALL" ? true : d.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [donors, search, typeFilter, statusFilter]);

  // إحصائيات بسيطة
  const totalDonors = donors.length;
  const activeCount = useMemo(
    () => donors.filter((d) => d.status === "ACTIVE").length,
    [donors]
  );
  const ingoCount = useMemo(
    () => donors.filter((d) => d.donorType === "INGO").length,
    [donors]
  );

  // فتح مودال Edit
  const openEditModal = (donor) => {
    setEditDonor(donor);
    setEditErrors({});
    setEditForm({
      name: donor.name,
      donorType: donor.donorType,
      contactEmail: donor.contactEmail || "",
      phone: donor.phone || "",
      status: donor.status,
      notes: donor.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateEdit = () => {
    const errs = {};
    if (!editForm.name.trim()) {
      errs.name = "Donor name is required";
    }
    if (!editForm.donorType) {
      errs.donorType = "Donor type is required";
    }
    return errs;
  };

  const saveEditDonor = (e) => {
    e.preventDefault();
    const v = validateEdit();
    if (Object.keys(v).length > 0) {
      setEditErrors(v);
      return;
    }

    setDonors((prev) =>
      prev.map((d) =>
        d.id === editDonor.id
          ? {
              ...d,
              name: editForm.name.trim(),
              donorType: editForm.donorType,
              contactEmail: editForm.contactEmail.trim() || "",
              phone: editForm.phone.trim() || "",
              status: editForm.status,
              notes: editForm.notes.trim() || "",
            }
          : d
      )
    );

    setEditDonor(null);
  };

  return (
    <div className="space-y-6 bg-gray-50 p-6 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Donors – Funding Partners
          </h1>
          <p className="text-sm text-gray-500">
            إدارة الممولين (INGOs, NGOs, Government, Municipalities, Private) مع
            بيانات الاتصال والحالة.
          </p>
        </div>

        <Link
          to="/donors/add"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
        >
          <span className="text-lg leading-none">＋</span>
          <span>Add Donor</span>
        </Link>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Donors" value={totalDonors} sub="All partners" />
        <StatCard
          title="Active Donors"
          value={activeCount}
          sub="Currently supporting WT"
        />
        <StatCard title="INGO Donors" value={ingoCount} sub="INGO partners" />
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2 w-full md:max-w-md">
          <input
            type="text"
            placeholder="Search by name, type, email…"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* نوع الممول */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Type:</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="ALL">All</option>
              <option value="INGO">INGO</option>
              <option value="NGO">NGO</option>
              <option value="Government">Government</option>
              <option value="Municipality">Municipality</option>
              <option value="Private">Private</option>
            </select>
          </div>

          {/* حالة الممول */}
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
        </div>
      </div>

      {/* جدول الممولين */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wide">
              <tr>
                <Th>Name</Th>
                <Th>Type</Th>
                <Th>Contact Email</Th>
                <Th>Phone</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredDonors.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-sm text-gray-500"
                  >
                    No donors match the current filters.
                  </td>
                </tr>
              ) : (
                filteredDonors.map((donor) => (
                  <tr key={donor.id} className="hover:bg-gray-50">
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">
                          {donor.name}
                        </span>
                        {donor.notes && (
                          <span className="text-[11px] text-gray-400 truncate max-w-xs">
                            {donor.notes}
                          </span>
                        )}
                      </div>
                    </Td>

                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          typeColors[donor.donorType] ||
                          "bg-gray-100 text-gray-700 border border-gray-200"
                        }`}
                      >
                        {donor.donorType}
                      </span>
                    </Td>

                    <Td>{donor.contactEmail || "-"}</Td>
                    <Td>{donor.phone || "-"}</Td>

                    <Td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          statusColors[donor.status]
                        }`}
                      >
                        {donor.status}
                      </span>
                    </Td>

                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          onClick={() => setViewDonor(donor)}
                        >
                          View
                        </button>
                        <button
                          className="px-2 py-1 text-[11px] rounded-lg border border-blue-500 text-blue-600 hover:bg-blue-50"
                          onClick={() => openEditModal(donor)}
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
      {viewDonor && (
        <Modal
          onClose={() => setViewDonor(null)}
          title={`Donor details – ${viewDonor.name}`}
        >
          <div className="space-y-3 text-sm text-gray-800">
            <Row label="Name" value={viewDonor.name} />
            <Row label="Type" value={viewDonor.donorType} />
            <Row
              label="Contact email"
              value={viewDonor.contactEmail || "-"}
            />
            <Row label="Phone" value={viewDonor.phone || "-"} />
            <Row label="Status" value={viewDonor.status} />

            {viewDonor.notes && (
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700">
                  {viewDonor.notes}
                </p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {editDonor && (
        <Modal
          onClose={() => setEditDonor(null)}
          title={`Edit donor – ${editDonor.name}`}
        >
          <form onSubmit={saveEditDonor} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Donor name <span className="text-red-500">*</span>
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

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Donor type <span className="text-red-500">*</span>
              </label>
              <select
                name="donorType"
                value={editForm.donorType}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="INGO">INGO</option>
                <option value="NGO">NGO</option>
                <option value="Government">Government</option>
                <option value="Municipality">Municipality</option>
                <option value="Private">Private</option>
              </select>
              {editErrors.donorType && (
                <p className="mt-1 text-xs text-red-500">
                  {editErrors.donorType}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Contact email
              </label>
              <input
                type="email"
                name="contactEmail"
                value={editForm.contactEmail}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Phone
              </label>
              <input
                type="text"
                name="phone"
                value={editForm.phone}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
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
                value={editForm.notes}
                onChange={handleEditChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditDonor(null)}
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

// مكوّنات صغيرة لإعادة الاستخدام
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

// نفس Modal تبع Trucks: بالنص + scroll داخلي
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

export default DonorsPage;
