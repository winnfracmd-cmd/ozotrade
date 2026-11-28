import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import LandingPage from "./pages/LandingPage";
import Layout from "./components/Layout";
import DashboardHome from "./pages/DashboardHome";
import BrokerPage from "./pages/BrokerPage";
import AddBrokerPage from "./pages/AddBrokerPage";
import AuthCallback from "./components/AuthCallback";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "./components/ui/toaster";

// Placeholder components
const StrategyBuilder = () => <div className="p-8"><h1 className="text-3xl font-bold">Strategy Builder</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Strategies = () => <div className="p-8"><h1 className="text-3xl font-bold">Strategies</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Backtesting = () => <div className="p-8"><h1 className="text-3xl font-bold">Backtesting</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Reports = () => <div className="p-8"><h1 className="text-3xl font-bold">Reports</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;
const Subscription = () => <div className="p-8"><h1 className="text-3xl font-bold">Subscription</h1><p className="mt-4 text-gray-600">Coming Soon...</p></div>;

// Router component to handle auth callback check
function AppRouter() {
  const location = useLocation();
  
  // CRITICAL: Check for session_id in URL fragment synchronously during render
  // This prevents race conditions by processing auth callback before other routes
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }
  
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<SignIn />} />
      <Route path="/signup" element={<SignUp />} />
      
      {/* Protected Routes with Layout */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="broker" element={<BrokerPage />} />
        <Route path="add-broker" element={<AddBrokerPage />} />
        <Route path="strategy-builder" element={<StrategyBuilder />} />
        <Route path="strategies" element={<Strategies />} />
        <Route path="backtesting" element={<Backtesting />} />
        <Route path="reports" element={<Reports />} />
        <Route path="subscription" element={<Subscription />} />
      </Route>
      
      {/* Redirect to dashboard if no match */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <AppRouter />
          <Toaster />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;