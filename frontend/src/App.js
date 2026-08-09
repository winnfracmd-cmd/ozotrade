import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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

// Placeholder components
const StrategyBuilder = () => <div className="p-8"><h1 className="text-3xl font-bold">Strategy Builder</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Strategies = () => <div className="p-8"><h1 className="text-3xl font-bold">Strategies</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Backtesting = () => <div className="p-8"><h1 className="text-3xl font-bold">Backtesting</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Reports = () => <div className="p-8"><h1 className="text-3xl font-bold">Reports</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Subscription = () => <div className="p-8"><h1 className="text-3xl font-bold">Subscription</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* Protected Routes with Layout */}
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardHome />} />
              <Route path="broker" element={<BrokerPage />} />
              <Route path="add-broker" element={<AddBrokerPage />} />
              <Route path="strategy-builder" element={<StrategyBuilder />} />
              <Route path="strategies" element={<Strategies />} />
              <Route path="backtesting" element={<Backtesting />} />
              <Route path="reports" element={<Reports />} />
              <Route path="subscription" element={<Subscription />} />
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