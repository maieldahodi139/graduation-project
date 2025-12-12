import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./tailadmin/layout/AppLayout";
import StationsPage from "./tailadmin/pages/stations/StationsPage.jsx";
import AddParentStation  from "./tailadmin/pages/stations/AddParentStation.jsx";
import AddBranch from "./tailadmin/pages/stations/AddBranch";
import DriversPage from "./tailadmin/pages/Drivers/DriversPage";
import AddDriverPage from "./tailadmin/pages/Drivers/AddDriverPage.jsx";
import WorkersPage from "./tailadmin/pages/Workers/WorkersPage";
import AddWorkerPage from "./tailadmin/pages/Workers/AddWorkerPage";
import TrucksPage from "./tailadmin/pages/trucks/TrucksPage.jsx";
import AddTruckPage from "./tailadmin/pages/trucks/AddTruckPage";
import DonorsPage from "./tailadmin/pages/donors/DonorsPage";
import AddDonorPage from "./tailadmin/pages/donors/AddDonorPage";
import ProjectsPage from "./tailadmin/pages/projects/ProjectsPage";
import AddProjectPage from "./tailadmin/pages/projects/AddProjectPage";
import TripsPage from "./tailadmin/pages/trips/TripsPage";
import AddTripPage from "./tailadmin/pages/trips/AddTripPage";

const Dashboard = () => (
  <div className="text-xl font-bold">Dashboard Home</div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/stations" element={<StationsPage />} />
          <Route path="/trucks" element={<TrucksPage />} />
          <Route path="/trucks/add" element={<AddTruckPage />} />
          <Route path="/stations/add-parent" element={<AddParentStation />} />
          <Route path="/stations/add-branch" element={<AddBranch />} />
          <Route path="/drivers" element={<DriversPage />} />
          <Route path="/drivers/add" element={<AddDriverPage />} />
          <Route path="/workers" element={<WorkersPage />} />
          <Route path="/workers/add" element={<AddWorkerPage />} />
          <Route path="/donors" element={<DonorsPage />} />
          <Route path="/donors/add" element={<AddDonorPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/add" element={<AddProjectPage />} />
          <Route path="/trips" element={<TripsPage />} />
          <Route path="/trips/add" element={<AddTripPage />} />





        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
