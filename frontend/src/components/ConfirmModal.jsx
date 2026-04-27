import React from 'react';
import '../styles/ConfirmModal.css';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirmar", type = "danger" }) => {
  if (!isOpen) return null;

  return (
    <div className="cm-overlay">
      <div className="cm-card animate-pop">
        <div className={`cm-header ${type}`}>
          <span className="cm-icon">
            {type === 'danger' ? '⚠️' : '❓'}
          </span>
        </div>
        
        <div className="cm-body">
          <h3>{title}</h3>
          <p>{message}</p>
        </div>

        <footer className="cm-footer">
          <button className="btn-cm-cancel" onClick={onClose}>
            CANCELAR
          </button>
          <button className={`btn-cm-confirm ${type}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default ConfirmModal;