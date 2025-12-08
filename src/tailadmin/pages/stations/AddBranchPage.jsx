import { useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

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

export default function AddBranchPage() {
  const navigate = useNavigate();
  const { stationId } = useParams();
  const location = useLocation();

  // اسم المحطة نجيبه من الـ state لو مبعوث، وإلا نظهر ID فقط
  const stationName = location.state?.stationName || `Station #${stationId}`;

  // نموذج الفرع
  const emptyBranch = {
    branchName: "",
    addressId: "",
    dailyCapacityCups: "",
    supervisorName: "",
    supervisorPhone: "",
    status: "ACTIVE",
  };

  const [branchForm, setBranchForm] = useState(emptyBranch);

  // حالة لاختيار العنوان بالتسلسل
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

  // ===== Cascading Address Logic =====
  const governorates = [...new Set(addresses.map((a) => a.governorate))];

  const localities = addresses
    .filter((a) => a.governorate === branchLocation.governorate)
    .map((a) => a.locality);
  const uniqueLocalities = [...new Set(localities)];

  const neighborhoods = addresses
    .filter(
      (a) =>
        a.governorate === branchLocation.governorate &&
        a.locality === branchLocation.locality,
    )
    .map((a) => a.neighborhood);
  const uniqueNeighborhoods = [...new Set(neighborhoods)];

  const streets = addresses.filter(
    (a) =>
      a.governorate === branchLocation.governorate &&
      a.locality === branchLocation.locality &&
      a.neighborhood === branchLocation.neighborhood,
  );

  const selectedAddress =
    addresses.find((a) => a.id === Number(branchForm.addressId)) || null;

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

  const handleStreetChange = (e) => {
    const value = e.target.value;
    setBranchForm((prev) => ({
      ...prev,
      addressId: value,
    }));
  };
const handleSaveBranch = () => {
  if (!branchForm.branchName.trim()) {
    alert("Branch name is required.");
    return;
  }
  if (!branchForm.addressId) {
    alert("Address is required.");
    return;
  }

  const saved = JSON.parse(localStorage.getItem("wt_branches") || "[]");

  const addressObj = addresses.find(a => a.id === Number(branchForm.addressId));

  const newBranch = {
    id: Date.now(),
    stationId: Number(stationId),               // <<< مهم جداً
    stationName: stationName,                  // <<< مهم جداً
    branchName: branchForm.branchName,
    dailyCapacityCups: branchForm.dailyCapacityCups,
    supervisorName: branchForm.supervisorName,
    supervisorPhone: branchForm.supervisorPhone,
    status: branchForm.status,
    address: addressObj 
      ? `${addressObj.governorate} – ${addressObj.locality} – ${addressObj.neighborhood} – ${addressObj.street}`
      : ""
  };

  localStorage.setItem("wt_branches", JSON.stringify([...saved, newBranch]));

  navigate("/stations/all", {
    state: {
      filterStationId: Number(stationId)
    }
  });
};




  return (
    <div className="p-6 space-y-6">
      {/* Title + Breadcrumb بسيط */}
      <div className="flex flex-col gap-1 mb-2">
        <h1 className="text-2xl font-semibold text-gray-800">
          Add Branch
        </h1>
        <p className="text-sm text-gray-500">
          Main Station: <span className="font-medium text-gray-700">{stationName}</span>
        </p>
      </div>

      {/* Card الرئيسي */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold text-primary mb-4">
          Branch Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Branch Name */}
          <div>
            <label className="form-label">Branch Name</label>
            <input
              className="input-form"
              name="branchName"
              value={branchForm.branchName}
              onChange={handleBranchChange}
              placeholder="Sheikh Radwan Filling Point"
            />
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
              placeholder="مثلاً 300"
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
        </div>

        {/* Address Section */}
        <h3 className="text-md font-semibold mt-6 mb-3 text-gray-800">
          Branch Address
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          {/* Street → addressId */}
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

          {/* Lat / Long */}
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

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            className="px-4 py-2 bg-gray-200 rounded-lg"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>

          <button
            type="button"
            className="px-4 py-2 bg-[#007E94] text-white font-medium rounded-lg"
            onClick={handleSaveBranch}
          >
            Save Branch
          </button>
        </div>
      </div>
    </div>
  );
}
