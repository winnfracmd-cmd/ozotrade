import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Layout from "./components/Layout";
import DashboardHome from "./pages/DashboardHome";
import BrokerPage from "./pages/BrokerPage";
import AddBrokerPage from "./pages/AddBrokerPage";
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
        <Routes>
          <Route path="/" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          
          {/* Protected Routes with Layout */}
          <Route path="/" element={<Layout />}>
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
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;