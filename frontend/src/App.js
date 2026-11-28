import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import TeamPage from "./pages/TeamPage";
import GenealogyPage from "./pages/GenealogyPage";
import ForgotUserId from "./pages/ForgotUserId";
import RegistrationSuccess from "./pages/RegistrationSuccess";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Layout from "./components/Layout";
import DashboardHome from "./pages/DashboardHome";
import BrokerPage from "./pages/BrokerPage";
import AddBrokerPage from "./pages/AddBrokerPage";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "./components/ui/toaster";

const ComingSoon = ({ title }) => (
  <div data-testid={`coming-soon-${title.toLowerCase().replace(/\s+/g, '-')}`} className="mx-auto max-w-[1200px] text-white">
    <p className="oz-eyebrow">OZO Platform</p>
    <h1 className="mt-2 text-3xl font-extrabold tracking-tight">{title}</h1>
    <div className="mt-6 rounded-[20px] border border-[#243244] bg-[#141E2B] p-8">
      <span className="rounded-full border border-[#243244] px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-[#9AA7B7]">Coming soon</span>
      <p className="mt-4 text-[15px] text-[#9AA7B7]">This section is in development and will be available soon.</p>
    </div>
  </div>
);
const StrategyBuilder = () => <ComingSoon title="Strategy Builder" />;
const Strategies = () => <ComingSoon title="Strategies" />;
const Backtesting = () => <ComingSoon title="Backtesting" />;
const Reports = () => <ComingSoon title="Reports" />;
const Subscription = () => <ComingSoon title="Subscription" />;

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/register" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/registration-success" element={<RegistrationSuccess />} />
            <Route path="/forgot-user-id" element={<ForgotUserId />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* Protected Routes with Layout */}
            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/dashboard" element={<DashboardHome />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/genealogy" element={<GenealogyPage />} />
              <Route path="/broker" element={<BrokerPage />} />
              <Route path="/add-broker" element={<AddBrokerPage />} />
              <Route path="/strategy-builder" element={<StrategyBuilder />} />
              <Route path="/strategies" element={<Strategies />} />
              <Route path="/backtesting" element={<Backtesting />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/subscription" element={<Subscription />} />
            </Route>
            
            {/* Redirect to signin if no match */}
            <Route path="*" element={<Navigate to="/signin" replace />} />
          </Routes>
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;