import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Copy, ExternalLink } from 'lucide-react';
import { toast } from '../hooks/use-toast';
import '../styles/AddBroker.css';

const AddBrokerPage = () => {
  const [selectedBroker, setSelectedBroker] = useState('STOXKART');
  const [brokerId, setBrokerId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const brokers = [
    { name: 'STOXKART', logo: '🦌', color: '#10b981' },
    { name: 'Upstox', logo: '⬆️', color: '#8b5cf6' },
    { name: 'FINVASIA', logo: '∞', color: '#f59e0b' },
    { name: 'FYERS', logo: '🔷', color: '#3b82f6' },
    { name: 'Dhan', logo: '₹', color: '#10b981' },
    { name: 'Groww', logo: '📈', color: '#06b6d4' },
    { name: 'Zerodha', logo: '⚡', color: '#ef4444' },
    { name: 'Alice', logo: '🎯', color: '#14b8a6' },
    { name: 'Angel', logo: '🔺', color: '#f97316' },
    { name: 'Master Trust', logo: '🔵', color: '#3b82f6' },
  ];

  const filteredBrokers = brokers.filter(broker => 
    broker.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopyUrl = () => {
    navigator.clipboard.writeText('https://web.ozotrade.com/connect-broker');
    toast({
      title: 'Copied!',
      description: 'Redirect URL copied to clipboard'
    });
  };

  const handleSubmit = () => {
    if (!brokerId) {
      toast({
        title: 'Error',
        description: 'Please enter your Broker ID',
        variant: 'destructive'
      });
      return;
    }
    toast({
      title: 'Coming soon',
      description: `Broker connection for ${selectedBroker} is not live yet. We'll notify you when it's available.`
    });
  };

  return (
    <div className="add-broker-page">
      <div className="add-broker-container">
        {/* Left Section - Broker Selection */}
        <div className="broker-selection">
          <div className="selection-header">
            <h1 className="page-title">Add Your Broker</h1>
            <p className="page-subtitle">
              Browse the partner list and pick the broker you want to connect with OZO TRADE.
            </p>
            <p className="disclaimer-text">
              Broker logo rights are completely of broker itself. We (OZO TRADE) do not claim any right on broker logo.
            </p>
          </div>

          {/* Search Bar */}
          <div className="search-container">
            <Search size={20} className="search-icon" />
            <Input
              type="text"
              placeholder="Search broker"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Popular Brokers */}
          <div className="brokers-section">
            <h2 className="section-subtitle">Popular Brokers</h2>
            <div className="brokers-grid">
              {filteredBrokers.map((broker) => (
                <button
                  key={broker.name}
                  onClick={() => setSelectedBroker(broker.name)}
                  className={`broker-card ${selectedBroker === broker.name ? 'selected' : ''}`}
                >
                  <div 
                    className="broker-logo"
                    style={{ color: broker.color }}
                  >
                    {broker.logo}
                  </div>
                  <span className="broker-name">{broker.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section - Broker Details Form */}
        <div className="broker-details">
          <div className="details-header">
            <h2 className="details-title">Add Your Broker Detail</h2>
            <p className="details-subtitle">
              Enter the login information or tokens required by your broker so we can finish the setup.
            </p>
          </div>

          {/* Selected Broker Display */}
          <div className="selected-broker-display">
            <div className="selected-broker-info">
              <div className="selected-broker-logo">
                {brokers.find(b => b.name === selectedBroker)?.logo}
              </div>
              <span className="selected-broker-name">{selectedBroker}</span>
            </div>
            <button className="help-link">
              How to add {selectedBroker}? <ExternalLink size={16} />
            </button>
          </div>

          {/* Form */}
          <div className="broker-form">
            <div className="form-group">
              <label className="form-label">Broker ID</label>
              <Input
                type="text"
                placeholder="Enter Broker ID"
                value={brokerId}
                onChange={(e) => setBrokerId(e.target.value)}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Redirect Url <span className="info-icon">ⓘ</span>
              </label>
              <div className="url-input-group">
                <Input
                  type="text"
                  value="https://web.ozotrade.com/connect-broker"
                  readOnly
                  className="form-input url-input"
                />
                <button 
                  onClick={handleCopyUrl}
                  className="copy-btn"
                  title="Copy URL"
                >
                  <Copy size={18} />
                </button>
              </div>
            </div>

            <Button 
              onClick={handleSubmit}
              className="submit-btn"
              data-testid="add-broker-submit-btn"
            >
              Submit (coming soon)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddBrokerPage;