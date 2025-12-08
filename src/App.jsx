import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./tailadmin/layout/AppLayout";
import StationsPage from "./tailadmin/pages/stations/StationsPage.jsx";
import AddStationPage from "./tailadmin/pages/stations/AddStationPage.jsx";
import TrucksPage from "./tailadmin/pages/trucks/TrucksPage.jsx";
import AddBranchPage from "./tailadmin/pages/stations/AddBranchPage";
import StationsAllPage from "./tailadmin/pages/stations/StationsAllPage";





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
          <Route path="/stations/add" element={<AddStationPage />} />
          <Route path="/stations/add-branch/:stationId" element={<AddBranchPage />} />
          <Route path="/stations/all" element={<StationsAllPage />} />




        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
