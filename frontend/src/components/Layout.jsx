import { BrandLogo } from './BrandLogo';
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, Link2, TrendingUp, Layers, BarChart3, FileText, CreditCard, ChevronLeft, ChevronRight, Bell, LogOut, Users, Menu, X, GitBranch } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/Layout.css';
import '../styles/ozo-dash.css';
import './landing/landing.css';

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => { document.documentElement.classList.remove('dark'); }, []);

  const handleLogout = async () => {
    navigate('/', { replace: true });
    await logout();
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Users, label: 'My Team', path: '/team' },
    { icon: GitBranch, label: 'Genealogy', path: '/genealogy' },
    { icon: Link2, label: 'Broker', path: '/broker' },
    { icon: TrendingUp, label: 'Strategy Builder', path: '/strategy-builder' },
    { icon: Layers, label: 'Strategies', path: '/strategies' },
    { icon: BarChart3, label: 'Backtesting', path: '/backtesting', hasSubmenu: true },
    { icon: FileText, label: 'Reports', path: '/reports' },
    { icon: CreditCard, label: 'Subscription', path: '/subscription' },
  ];

  const collapsed = sidebarCollapsed && !mobileOpen;

  return (
    <div className="layout-container ozo-dash">
      {/* Sidebar */}
      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} data-testid="sidebar-backdrop" />}
      <aside data-testid="sidebar" className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <div className="flex items-center gap-2">
            <BrandLogo className={collapsed ? "h-5" : "h-7"} testId="sidebar-logo" />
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
                data-testid={`nav-${item.path.slice(1)}`}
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
                <div className="user-id">{user?.member_id || user?.email || 'User'}</div>
                <div className="user-broker">{user?.name || 'OZO TRADE'}</div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`logout-btn ${collapsed ? 'justify-center' : ''}`}
            data-testid="sidebar-logout-btn"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout</span>}
          </button>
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
            <BrandLogo className="h-6" testId="mobile-header-logo" />
          </div>
          <div className="header-actions">
            <button className="icon-btn" title="Notifications" aria-label="Notifications" data-testid="header-notifications-btn">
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