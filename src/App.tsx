import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import HospitalRegistration from "./pages/HospitalRegistration";
import PatientSignup from "./pages/PatientSignup";
import PatientLogin from "./pages/PatientLogin";
import ComingSoon from "./pages/ComingSoon";
import NotFound from "./pages/NotFound";
import AdminLayout from "./pages/admin/AdminLayout";
import Overview from "./pages/admin/Overview";
import HospitalApprovals from "./pages/admin/HospitalApprovals";
import Patients from "./pages/admin/Patients";
import ActivityLog from "./pages/admin/ActivityLog";
import AdminSettings from "./pages/admin/AdminSettings";
import PatientDashboardLayout from "./pages/patient/PatientDashboardLayout";
import PatientOverview from "./pages/patient/PatientOverview";
import PatientRecords from "./pages/patient/PatientRecords";
import PatientReports from "./pages/patient/PatientReports";
import PatientAppointments from "./pages/patient/PatientAppointments";
import PatientFindDoctors from "./pages/patient/PatientFindDoctors";
import PatientEmergency from "./pages/patient/PatientEmergency";
import PatientSettings from "./pages/patient/PatientSettings";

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
          <Route path="/patient/reset-password" element={<ComingSoon />} />
          <Route path="/hospital/login" element={<ComingSoon />} />
          {/* Admin routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<Overview />} />
            <Route path="hospitals" element={<HospitalApprovals />} />
            <Route path="patients" element={<Patients />} />
            <Route path="logs" element={<ActivityLog />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
