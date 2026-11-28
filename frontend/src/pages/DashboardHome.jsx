import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ChevronLeft, ChevronRight, MessageCircle, Phone } from 'lucide-react';
import '../styles/Dashboard.css';
import { ReferralCard } from '../components/dashboard/ReferralCard';
import { TeamList } from '../components/dashboard/TeamList';

const DashboardHome = () => {
  const navigate = useNavigate();

  const strategyTemplates = [
    { id: 1, name: '1.5 % SL Strangle BNF' },
    { id: 2, name: 'Nifty ND and Option buying' },
    { id: 3, name: 'Sniper Nifty Option Buying' },
  ];

  const socialChannels = [
    { name: 'Telegram Channel', icon: '📱', color: 'bg-blue-500' },
    { name: 'Youtube Channel', icon: '▶️', color: 'bg-red-500' },
    { name: 'Instagram', icon: '📷', color: 'bg-pink-500' },
  ];

  return (
    <div className="dashboard-home">
      {/* Header Section */}
      <div className="dashboard-header">
        <h1 className="page-title">My Dashboard</h1>
        <div className="strategy-status">
          <span className="status-label">Strategy Deployed</span>
          <select className="broker-select">
            <option>No broker selected</option>
          </select>
        </div>
      </div>

      <div className="mb-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <ReferralCard />
        <TeamList limit={5} />
      </div>

      {/* Main Content Grid */}
      <div className="dashboard-grid">
        {/* Connect Broker Card */}
        <div className="broker-card">
          <div className="broker-card-content">
            <h2 className="broker-title">Connect to your broker</h2>
            <p className="broker-subtitle">
              Deploy, Manage & Track Your Strategies, All From One Broker Account.
            </p>
            <Button 
              onClick={() => navigate('/add-broker')}
              className="add-broker-btn"
            >
              + Add Broker
            </Button>
          </div>
          <div className="broker-badge">
            WINNFRA GLOBAL
          </div>
        </div>

        {/* No Strategies Card */}
        <div className="no-strategies-card">
          <div className="empty-state-icon">
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
              <path d="M40 10L50 25L65 30L52.5 42.5L55 57.5L40 50L25 57.5L27.5 42.5L15 30L30 25L40 10Z" 
                    fill="#E5E7EB" stroke="#D1D5DB" strokeWidth="2"/>
            </svg>
          </div>
          <h3 className="empty-state-title">No Strategies Deployed</h3>
          <p className="empty-state-text">You haven't deployed any trading strategies yet.</p>
          <Button 
            onClick={() => navigate('/strategy-builder')}
            className="create-strategy-btn"
          >
            Create Strategy
          </Button>
        </div>
      </div>

      {/* Strategy Templates */}
      <div className="templates-section">
        <div className="section-header">
          <h2 className="section-title">Strategy Templates</h2>
          <div className="pagination-controls">
            <button className="pagination-btn">
              <ChevronLeft size={20} />
            </button>
            <span className="page-number">1</span>
            <button className="pagination-btn">
              <ChevronRight size={20} />
            </button>
            <button className="see-all-btn">See All</button>
          </div>
        </div>

        <div className="templates-grid">
          {strategyTemplates.map((template) => (
            <div key={template.id} className="template-card">
              <h3 className="template-name">{template.name}</h3>
              <Button className="add-template-btn">
                Add to my strategy
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Section */}
      <div className="bottom-section">
        {/* Join Us */}
        <div className="join-section">
          <h2 className="section-title">Join Us</h2>
          <div className="social-channels">
            {socialChannels.map((channel) => (
              <div key={channel.name} className="social-item">
                <div className={`social-icon ${channel.color}`}>
                  {channel.icon}
                </div>
                <span className="social-name">{channel.name}</span>
                <Button className="join-btn">Join</Button>
              </div>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="support-section">
          <h2 className="section-title">Support</h2>
          <div className="support-card">
            <h3 className="support-title">Need Help? We're Here for You!</h3>
            <p className="support-text">
              Have questions or facing issues? Our support team is ready to assist you with any queries or concerns.
            </p>
            <div className="support-actions">
              <Button className="support-btn whatsapp-btn">
                <MessageCircle size={20} />
                WhatsApp
              </Button>
              <Button className="support-btn call-btn">
                <Phone size={20} />
                Call Us
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;