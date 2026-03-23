import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { BarChart3, TrendingUp, Settings, LogOut } from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-blue-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center transform rotate-45">
              <div className="w-4 h-4 bg-white transform -rotate-45 clip-triangle"></div>
            </div>
            <span className="text-2xl font-bold text-gray-900">Algorooms</span>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="flex items-center gap-2"
          >
            <LogOut size={20} />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to Algorooms</h1>
        <p className="text-gray-600 mb-12">Start building your trading strategies</p>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
              <BarChart3 className="text-blue-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Strategies</h3>
            <p className="text-gray-600 mb-4">Create and manage your trading strategies</p>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Get Started
            </Button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
              <TrendingUp className="text-green-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Backtest</h3>
            <p className="text-gray-600 mb-4">Test your strategies with historical data</p>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Start Testing
            </Button>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
              <Settings className="text-purple-600" size={24} />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Settings</h3>
            <p className="text-gray-600 mb-4">Configure your account and preferences</p>
            <Button className="w-full bg-blue-600 hover:bg-blue-700">
              Configure
            </Button>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-12 bg-white rounded-xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About Algorooms</h2>
          <p className="text-gray-600 leading-relaxed">
            Algorooms is a comprehensive algorithmic trading platform that empowers traders to create, test, and execute trading strategies with ease. Our platform provides powerful tools for strategy development, backtesting with historical data, and seamless integration with brokers for live trading.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;