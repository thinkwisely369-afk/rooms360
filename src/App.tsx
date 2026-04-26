import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import LandingPage from "./pages/LandingPage";
import DashboardLayout from "./layouts/DashboardLayout";
import DashboardHome from "./pages/DashboardHome";
import RoomsPage from "./pages/RoomsPage";
import ReservationsPage from "./pages/ReservationsPage";
import CalendarPage from "./pages/CalendarPage";
import GuestsPage from "./pages/GuestsPage";
import InvoiceBuilderPage from "./pages/InvoiceBuilderPage";
import AdminHotelsPage from "./pages/AdminHotelsPage";
import SettingsPage from "./pages/SettingsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import HousekeepingPage from "./pages/HousekeepingPage";
import NightAuditPage from "./pages/NightAuditPage";
import MealPlansPage from "./pages/MealPlansPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardHome />} />
              <Route path="rooms" element={<RoomsPage />} />
              <Route path="reservations" element={<ReservationsPage />} />
              <Route path="calendar" element={<CalendarPage />} />
              <Route path="guests" element={<GuestsPage />} />
              <Route path="invoice" element={<InvoiceBuilderPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="housekeeping" element={<HousekeepingPage />} />
              <Route path="night-audit" element={<NightAuditPage />} />
              <Route path="admin/hotels" element={<AdminHotelsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="meal-plans" element={<MealPlansPage />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
