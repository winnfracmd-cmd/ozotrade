import { BrandLogo } from './BrandLogo';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, Link2, TrendingUp, Layers, BarChart3, FileText, CreditCard, ChevronLeft, ChevronRight, Bell, Moon, Sun, Copy, LogOut, Users, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/Layout.css';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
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

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'My Team', path: '/team' },
    { icon: Link2, label: 'Broker', path: '/broker' },
    { icon: TrendingUp, label: 'Strategy Builder', path: '/strategy-builder' },
    { icon: Layers, label: 'Strategies', path: '/strategies' },
    { icon: BarChart3, label: 'Backtesting', path: '/backtesting', hasSubmenu: true },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: CreditCard, label: 'Subscription', path: '/subscription' },
  ];

  const collapsed = sidebarCollapsed && !mobileOpen;

  return (
    <div className={`layout-container ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Sidebar */}
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} data-testid="sidebar-backdrop" />}
      <aside data-testid="sidebar" className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <div className="flex items-center gap-2">
            <BrandLogo className={collapsed ? "h-5" : "h-7"} backdrop testId="sidebar-logo" />
          </div>
          <button 
            className="collapse-btn"
            onClick={() => (mobileOpen ? setMobileOpen(false) : setSidebarCollapsed(!collapsed))}
            aria-label={mobileOpen ? "Close menu" : "Toggle sidebar"}
            data-testid="sidebar-toggle-btn"
          >
            {mobileOpen ? <X size={20} /> : collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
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
                title={collapsed ? item.label : ''}
              >
                <Icon size={20} />
                {!collapsed && <span>{item.label}</span>}
                {item.hasSubmenu && !collapsed && <ChevronRight size={16} className="ml-auto" />}
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">{user?.name?.charAt(0) || 'U'}</div>
            {!collapsed && (
              <div className="user-info">
                <div className="user-id">{user?.email || 'User'}</div>
                <div className="user-broker">{user?.name || 'OZO TRADE'}</div>
              </div>
            )}
          </div>
          {!collapsed && (
            <button 
              onClick={handleLogout}
              className="logout-btn"
              title="Logout"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <div className="mobile-header-left">
            <button className="icon-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu" data-testid="dashboard-menu-btn">
              <Menu size={20} />
            </button>
            <BrandLogo className="h-6" backdrop testId="mobile-header-logo" />
          </div>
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