import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ThumbsUp } from 'lucide-react';
import '../styles/Broker.css';

const BrokerPage = () => {
  const navigate = useNavigate();

  return (
    <div className="broker-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Broker</h1>
          <p className="page-subtitle">Manage your connected brokers</p>
        </div>
        <Button 
          onClick={() => navigate('/add-broker')}
          className="add-broker-btn-header"
        >
          + Add Broker
        </Button>
      </div>

      <div className="broker-content">
        <div className="empty-state">
          <div className="empty-icon">
            <ThumbsUp size={120} strokeWidth={1} className="text-gray-300" />
          </div>
          <p className="empty-text">No Portfolio summary. Create Bucket!</p>
        </div>
      </div>
    </div>
  );
};

export default BrokerPage;