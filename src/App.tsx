import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminRoute from "@/components/AdminRoute";

// Pages
import Index from "@/pages/Index.tsx";
import Login from "@/pages/Login.tsx";
import Signup from "@/pages/Signup.tsx";
import Dashboard from "@/pages/Dashboard.tsx";
import AdminPanel from "@/pages/AdminPanel.tsx";
import PatternPage from "@/pages/PatternPage.tsx";
import Store from "@/pages/Store.tsx";
import TopicPage from "@/pages/topics/TopicPage.tsx";
import RoadmapPage from "@/pages/RoadmapPage.tsx";
import CompanyPage from "@/pages/CompanyPage.tsx";
import Test from "@/pages/test.tsx";
import ResetPassword from "@/pages/ResetPassword.tsx";
import CompanyPurchasePage from "@/pages/CompanyPurchasePage.tsx";
import Profile from "@/pages/Profile.tsx";
import Settings from "@/pages/Settings.tsx";
import ScrollToHashElement from "@/components/ScrollToHashElement";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <AuthProvider>
          <BrowserRouter>
            <ScrollToHashElement />
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/patterns/:id" element={<PatternPage />} />
              <Route path="/topics/:id" element={<TopicPage />} />
              <Route path="/company/:id" element={<CompanyPage />} />
              <Route path="/store" element={<Store />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
              <Route path="/test" element={<Test />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/company-pack" element={<CompanyPurchasePage />} />

              {/* Protected: logged-in users */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />

              {/* Protected: admin only */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminPanel />
                  </AdminRoute>
                }
              />

              {/* 404 fallback */}
              <Route path="*" element={<Index />} />
            </Routes>
          </BrowserRouter>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
