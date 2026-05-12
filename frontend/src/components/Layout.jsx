import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, Link2, TrendingUp, Layers, BarChart3, FileText, CreditCard, ChevronLeft, ChevronRight, Bell, Moon, Sun, Copy } from 'lucide-react';
import '../styles/Layout.css';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage for saved preference
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });

  // Apply dark mode on mount and when isDarkMode changes
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Toggle dark mode and apply to document
  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('darkMode', newMode.toString());
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Link2, label: 'Broker', path: '/broker' },
    { icon: TrendingUp, label: 'Strategy Builder', path: '/strategy-builder' },
    { icon: Layers, label: 'Strategies', path: '/strategies' },
    { icon: BarChart3, label: 'Backtesting', path: '/backtesting', hasSubmenu: true },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: CreditCard, label: 'Subscription', path: '/subscription' },
  ];

  return (
    <div className={`layout-container ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <div className="flex items-center gap-2">
            <div className="logo-icon">
              <div className="logo-inner"></div>
            </div>
            {!sidebarCollapsed && <span className="text-xl font-bold text-gray-900">OZO TRADE</span>}
          </div>
          <button 
            className="collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`nav-item ${isActive ? 'active' : ''}`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon size={20} />
                {!sidebarCollapsed && <span>{item.label}</span>}
                {item.hasSubmenu && !sidebarCollapsed && <ChevronRight size={16} className="ml-auto" />}
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">W</div>
            {!sidebarCollapsed && (
              <div className="user-info">
                <div className="user-id">AR459245</div>
                <div className="user-broker">WINNFRA GLOBAL</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <div className="header-actions">
            <button className="icon-btn" title="Copy">
              <Copy size={20} />
            </button>
            <button 
              className="icon-btn" 
              onClick={toggleDarkMode}
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="icon-btn" title="Notifications">
              <Bell size={20} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;