import { useState } from "react";

// مؤقتاً: بيانات عناوين جاهزة (محافظة / مدينة / حي / شارع / إحداثيات)
const addresses = [
  {
    id: 1,
    governorate: "Gaza",
    locality: "Gaza City",
    neighborhood: "Beach Camp",
    street: "Street 10",
    lat: 31.524819,
    long: 34.444123,
  },
  {
    id: 2,
    governorate: "Gaza",
    locality: "Gaza City",
    neighborhood: "Sheikh Radwan",
    street: "Al-Nasr Street",
    lat: 31.535,
    long: 34.47,
  },
  {
    id: 3,
    governorate: "Middle Area",
    locality: "Deir Al Balah",
    neighborhood: "Al Baraka",
    street: "Al-Mashtal Street",
    lat: 31.417,
    long: 34.35,
  },
  {
    id: 4,
    governorate: "Khan Younis",
    locality: "Khan Younis City",
    neighborhood: "Al Amal",
    street: "UNRWA Street",
    lat: 31.341,
    long: 34.305,
  },
];

export default function AddStationPage() {
  // ===== Main Station State =====
  const [stationForm, setStationForm] = useState({
    name: "",
    ownershipType: "UTILITY", // UTILITY أو CONTRACT_UNICEF
    totalCapacity: "",
  });

  const handleStationChange = (e) => {
    const { name, value } = e.target;
    setStationForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ===== Branches State =====
  const emptyBranch = {
    branchName: "",
    addressId: "",
    dailyCapacityCups: "",
    supervisorName: "",
    supervisorPhone: "",
    status: "ACTIVE",
  };

  const [branches, setBranches] = useState([]);
  const [branchForm, setBranchForm] = useState(emptyBranch);
  const [showBranchForm, setShowBranchForm] = useState(false);

  // حالة خاصة لاختيار العنوان بشكل متسلسل
  const [branchLocation, setBranchLocation] = useState({
    governorate: "",
    locality: "",
    neighborhood: "",
  });

  const handleBranchChange = (e) => {
    const { name, value } = e.target;
    setBranchForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ===== مشتقات العنوان (Cascading) =====
  const governorates = [...new Set(addresses.map((a) => a.governorate))];

  const localities = addresses
    .filter((a) => a.governorate === branchLocation.governorate)
    .map((a) => a.locality);
  const uniqueLocalities = [...new Set(localities)];

  const neighborhoods = addresses
    .filter(
      (a) =>
        a.governorate === branchLocation.governorate &&
        a.locality === branchLocation.locality
    )
    .map((a) => a.neighborhood);
  const uniqueNeighborhoods = [...new Set(neighborhoods)];

  const streets = addresses.filter(
    (a) =>
      a.governorate === branchLocation.governorate &&
      a.locality === branchLocation.locality &&
      a.neighborhood === branchLocation.neighborhood
  );

  const selectedAddress =
    addresses.find((a) => a.id === Number(branchForm.addressId)) || null;

  // تغيير المحافظة
  const handleGovernorateChange = (e) => {
    const value = e.target.value;
    setBranchLocation({
      governorate: value,
      locality: "",
      neighborhood: "",
    });
    setBranchForm((prev) => ({
      ...prev,
      addressId: "",
    }));
  };

  // تغيير المدينة
  const handleLocalityChange = (e) => {
    const value = e.target.value;
    setBranchLocation((prev) => ({
      ...prev,
      locality: value,
      neighborhood: "",
    }));
    setBranchForm((prev) => ({
      ...prev,
      addressId: "",
    }));
  };

  // تغيير الحي
  const handleNeighborhoodChange = (e) => {
    const value = e.target.value;
    setBranchLocation((prev) => ({
      ...prev,
      neighborhood: value,
    }));
    setBranchForm((prev) => ({
      ...prev,
      addressId: "",
    }));
  };

  // اختيار الشارع (هنا نحدد addressId)
  const handleStreetChange = (e) => {
    const value = e.target.value;
    setBranchForm((prev) => ({
      ...prev,
      addressId: value,
    }));
  };

  // حفظ فرع
  const handleSaveBranch = () => {
    if (!branchForm.branchName || !branchForm.addressId) {
      alert("Branch name and address are required.");
      return;
    }
    setBranches((prev) => [...prev, branchForm]);
    setBranchForm(emptyBranch);
    setBranchLocation({
      governorate: "",
      locality: "",
      neighborhood: "",
    });
    setShowBranchForm(false);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Title */}
      <h1 className="text-2xl font-semibold text-gray-700">Add Station</h1>

      {/* ==== MAIN STATION SECTION ==== */}
      <div className="bg-white p-6 rounded-xl shadow grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 mb-2">
          <h2 className="text-lg font-semibold text-primary">
            Main Station Information
          </h2>
        </div>

        {/* Station Name */}
        <div>
          <label className="form-label">Station Name</label>
          <input
            className="input-form"
            name="name"
            value={stationForm.name}
            onChange={handleStationChange}
            placeholder="Shorouq Plant"
          />
        </div>

        {/* Ownership */}
        <div>
          <label className="form-label">Ownership</label>
          <select
            className="input-form"
            name="ownershipType"
            value={stationForm.ownershipType}
            onChange={handleStationChange}
          >
            <option value="UTILITY">CMWU (Utility Owned)</option>
            <option value="CONTRACT_UNICEF">Contracted – UNICEF</option>
          </select>

          {stationForm.ownershipType === "CONTRACT_UNICEF" && (
            <p className="mt-1 text-xs text-blue-700">
              This station is operated under UNICEF contract only.
            </p>
          )}
        </div>

        {/* Total Capacity (optional) */}
        <div>
          <label className="form-label">Total Capacity (m³/day)</label>
          <input
            type="number"
            min={0}
            className="input-form"
            name="totalCapacity"
            value={stationForm.totalCapacity}
            onChange={handleStationChange}
            placeholder="450"
          />
        </div>

        <div className="md:col-span-2 mt-2">
        <button
            type="button"
            className="px-4 py-2 bg-[#007E94] text-white font-medium rounded-lg"
            onClick={() => setShowBranchForm(true)}
            >
            + Add Branch
        </button>

        </div>
      </div>

      {/* ==== BRANCH FORM ==== */}
      {showBranchForm && (
        <div className="mt-2 p-6 bg-white rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Add Branch</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch Name */}
            <div>
              <label className="form-label">Branch Name</label>
              <input
                className="input-form"
                name="branchName"
                value={branchForm.branchName}
                onChange={handleBranchChange}
              />
            </div>

            {/* Governorate */}
            <div>
              <label className="form-label">Governorate</label>
              <select
                className="input-form"
                value={branchLocation.governorate}
                onChange={handleGovernorateChange}
              >
                <option value="">Select governorate...</option>
                {governorates.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Locality */}
            <div>
              <label className="form-label">Locality</label>
              <select
                className="input-form"
                value={branchLocation.locality}
                onChange={handleLocalityChange}
                disabled={!branchLocation.governorate}
              >
                <option value="">Select locality...</option>
                {uniqueLocalities.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            {/* Neighborhood */}
            <div>
              <label className="form-label">Neighborhood</label>
              <select
                className="input-form"
                value={branchLocation.neighborhood}
                onChange={handleNeighborhoodChange}
                disabled={!branchLocation.locality}
              >
                <option value="">Select neighborhood...</option>
                {uniqueNeighborhoods.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            {/* Street (يعطي addressId) */}
            <div>
              <label className="form-label">Street</label>
              <select
                className="input-form"
                name="addressId"
                value={branchForm.addressId}
                onChange={handleStreetChange}
                disabled={!branchLocation.neighborhood}
              >
                <option value="">Select street...</option>
                {streets.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.street}
                  </option>
                ))}
              </select>
            </div>

            {/* Daily Capacity */}
            <div>
              <label className="form-label">Daily Capacity (cups/day)</label>
              <input
                type="number"
                min={0}
                className="input-form"
                name="dailyCapacityCups"
                value={branchForm.dailyCapacityCups}
                onChange={handleBranchChange}
              />
            </div>

            {/* Supervisor Name */}
            <div>
              <label className="form-label">Supervisor Name</label>
              <input
                className="input-form"
                name="supervisorName"
                value={branchForm.supervisorName}
                onChange={handleBranchChange}
              />
            </div>

            {/* Supervisor Phone */}
            <div>
              <label className="form-label">Supervisor Phone</label>
              <input
                className="input-form"
                name="supervisorPhone"
                value={branchForm.supervisorPhone}
                onChange={handleBranchChange}
              />
            </div>

            {/* Status */}
            <div>
              <label className="form-label">Status</label>
              <select
                className="input-form"
                name="status"
                value={branchForm.status}
                onChange={handleBranchChange}
              >
                <option value="ACTIVE">Active</option>
                <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                <option value="OUT_OF_SERVICE">Out of Service</option>
              </select>
            </div>

            {/* Lat/Long (عرض فقط من العنوان المختار) */}
            <div>
              <label className="form-label">Latitude</label>
              <input
                className="input-form"
                value={selectedAddress ? selectedAddress.lat : ""}
                readOnly
                disabled
              />
            </div>

            <div>
              <label className="form-label">Longitude</label>
              <input
                className="input-form"
                value={selectedAddress ? selectedAddress.long : ""}
                readOnly
                disabled
              />
            </div>
          </div>

          {/* Save branch */}
          <div className="flex gap-3 mt-4">
            <button
              type="button"
              className="px-4 py-2 bg-green-600 text-white rounded-lg"
              onClick={handleSaveBranch}
            >
              Save Branch
            </button>

            <button
              type="button"
              className="px-4 py-2 bg-gray-300 rounded-lg"
              onClick={() => {
                setBranchForm(emptyBranch);
                setBranchLocation({
                  governorate: "",
                  locality: "",
                  neighborhood: "",
                });
                setShowBranchForm(false);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ==== BRANCHES TABLE ==== */}
      {branches.length > 0 && (
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-lg font-semibold mb-3">Branches</h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-3">Branch Name</th>
                <th className="p-3">Address</th>
                <th className="p-3">Daily Capacity (cups)</th>
                <th className="p-3">Supervisor</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b, i) => {
                const addr = addresses.find(
                  (a) => a.id === Number(b.addressId)
                );
                return (
                  <tr key={i} className="border-t">
                    <td className="p-3">{b.branchName}</td>
                    <td className="p-3">
                      {addr
                        ? `${addr.governorate} – ${addr.locality} – ${addr.neighborhood} – ${addr.street}`
                        : "-"}
                    </td>
                    <td className="p-3">{b.dailyCapacityCups}</td>
                    <td className="p-3">{b.supervisorName}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Save Station Buttons (لسه بدون Backend) */}
      <div className="flex justify-end gap-4">
        <button className="px-4 py-2 bg-gray-200 rounded-lg">Cancel</button>
        <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
          Save Station
        </button>
      </div>
    </div>
  );
}
