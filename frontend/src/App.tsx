import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./views/LandingPage";
import HospitalRegistration from "./views/HospitalRegistration";
import PatientSignup from "./views/PatientSignup";
import PatientLogin from "./views/PatientLogin";
import ComingSoon from "./views/ComingSoon";
import PatientResetPassword from "./views/PatientResetPassword";
import HospitalLogin from "./views/HospitalLogin";
import NotFound from "./views/NotFound";
import AdminLayout from "./views/admin/AdminLayout";
import Overview from "./views/admin/Overview";
import HospitalApprovals from "./views/admin/HospitalApprovals";
import Patients from "./views/admin/Patients";
import ActivityLog from "./views/admin/ActivityLog";
import AdminSettings from "./views/admin/AdminSettings";
import PatientDashboardLayout from "./views/patient/PatientDashboardLayout";
import PatientOverview from "./views/patient/PatientOverview";
import PatientRecords from "./views/patient/PatientRecords";
import PatientReports from "./views/patient/PatientReports";
import PatientAppointments from "./views/patient/PatientAppointments";
import PatientFindDoctors from "./views/patient/PatientFindDoctors";
import PatientEmergency from "./views/patient/PatientEmergency";
import PatientSettings from "./views/patient/PatientSettings";
import HospitalDashboardLayout from "./views/hospital/HospitalDashboardLayout";
import HospitalOverview from "./views/hospital/HospitalOverview";
import HospitalPatients from "./views/hospital/HospitalPatients";
import HospitalAppointments from "./views/hospital/HospitalAppointments";
import HospitalEmergency from "./views/hospital/HospitalEmergency";
import HospitalBeds from "./views/hospital/HospitalBeds";
import HospitalStaff from "./views/hospital/HospitalStaff";
import HospitalInventory from "./views/hospital/HospitalInventory";
import HospitalBilling from "./views/hospital/HospitalBilling";
import HospitalAnalytics from "./views/hospital/HospitalAnalytics";
import HospitalDocuments from "./views/hospital/HospitalDocuments";
import HospitalSettings from "./views/hospital/HospitalSettings";
import HospitalPending from "./views/hospital/HospitalPending";
import HospitalRejected from "./views/hospital/HospitalRejected";
import PublicQRProfile from "./views/PublicQRProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<HospitalRegistration />} />
          <Route path="/patient/signup" element={<PatientSignup />} />
          <Route path="/patient/login" element={<PatientLogin />} />
          {/* Patient dashboard routes */}
          <Route path="/patient/dashboard" element={<PatientDashboardLayout />}>
            <Route index element={<PatientOverview />} />
            <Route path="records" element={<PatientRecords />} />
            <Route path="reports" element={<PatientReports />} />
            <Route path="appointments" element={<PatientAppointments />} />
            <Route path="find" element={<PatientFindDoctors />} />
            <Route path="emergency" element={<PatientEmergency />} />
            <Route path="settings" element={<PatientSettings />} />
          </Route>
          <Route path="/patient/reset-password" element={<PatientResetPassword />} />
          <Route path="/hospital/login" element={<HospitalLogin />} />
          <Route path="/hospital/pending" element={<HospitalPending />} />
          <Route path="/hospital/rejected" element={<HospitalRejected />} />
          {/* Hospital dashboard routes */}
          <Route path="/hospital/dashboard" element={<HospitalDashboardLayout />}>
            <Route index element={<HospitalOverview />} />
            <Route path="patients" element={<HospitalPatients />} />
            <Route path="appointments" element={<HospitalAppointments />} />
            <Route path="emergency" element={<HospitalEmergency />} />
            <Route path="beds" element={<HospitalBeds />} />
            <Route path="staff" element={<HospitalStaff />} />
            <Route path="inventory" element={<HospitalInventory />} />
            <Route path="billing" element={<HospitalBilling />} />
            <Route path="analytics" element={<HospitalAnalytics />} />
            <Route path="documents" element={<HospitalDocuments />} />
            <Route path="settings" element={<HospitalSettings />} />
          </Route>
          {/* Admin routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Overview />} />
            <Route path="hospitals" element={<HospitalApprovals />} />
            <Route path="patients" element={<Patients />} />
            <Route path="logs" element={<ActivityLog />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="/qr/:patientId" element={<PublicQRProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
