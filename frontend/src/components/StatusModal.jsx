import React from 'react';
import '../styles/StatusModal.css';

const StatusModal = ({ isOpen, onClose, title, message, type = "success" }) => {
  if (!isOpen) return null;

  return (
    <div className="sm-overlay">
      <div className="sm-card animate-pop-in">
        <div className={`sm-icon-container ${type}`}>
          {type === 'success' ? '✅' : '❌'}
        </div>
        <div className="sm-text">
          <h3>{title}</h3>
          <p>{message}</p>
        </div>
        <footer className="sm-footer">
          <button className={`btn-sm-action ${type}`} onClick={onClose}>
            CONTINUAR
          </button>
        </footer>
      </div>
    </div>
  );
};

export default StatusModal;