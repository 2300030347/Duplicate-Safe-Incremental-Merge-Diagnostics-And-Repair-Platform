import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout/Layout";
import Dashboard from "./pages/Dashboard";
import UploadProcess from "./pages/UploadProcess";
import IncrementalProcessing from "./pages/IncrementalProcessing";
import DataValidation from "./pages/DataValidation";
import EntityMatching from "./pages/EntityMatching";
import DuplicateDetection from "./pages/DuplicateDetection";
import InconsistencyDetection from "./pages/InconsistencyDetection";
import Diagnosis from "./pages/Diagnosis";
import RepairQuarantine from "./pages/RepairQuarantine";
import Reconciliation from "./pages/Reconciliation";
import FinalDataset from "./pages/FinalDataset";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<UploadProcess />} />
        <Route path="/incremental" element={<IncrementalProcessing />} />
        <Route path="/validation" element={<DataValidation />} />
        <Route path="/entity-matching" element={<EntityMatching />} />
        <Route path="/duplicates" element={<DuplicateDetection />} />
        <Route path="/inconsistencies" element={<InconsistencyDetection />} />
        <Route path="/diagnosis" element={<Diagnosis />} />
        <Route path="/repair" element={<RepairQuarantine />} />
        <Route path="/reconciliation" element={<Reconciliation />} />
        <Route path="/final-dataset" element={<FinalDataset />} />
      </Route>
    </Routes>
  );
}

export default App;