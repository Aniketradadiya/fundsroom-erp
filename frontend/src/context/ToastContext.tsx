import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Info, X, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
}

export interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
  variant?: 'danger' | 'warning' | 'primary';
  type?: 'danger' | 'warning' | 'primary';
}

interface ToastContextType {
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastType, duration?: number, title?: string) => void;
  removeToast: (id: string) => void;
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
    warning: (message: string, title?: string) => void;
  };
  confirmState: ConfirmOptions | null;
  confirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmOptions | null>(null);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', duration = 4000, title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, type, message, title, duration };

    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const toastHelpers = {
    success: (message: string, title?: string) => showToast(message, 'success', 4000, title || 'Success'),
    error: (message: string, title?: string) => showToast(message, 'error', 5000, title || 'Error'),
    info: (message: string, title?: string) => showToast(message, 'info', 4000, title || 'Notification'),
    warning: (message: string, title?: string) => showToast(message, 'warning', 4500, title || 'Warning'),
  };

  const confirm = useCallback((options: ConfirmOptions) => {
    setConfirmState(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  return (
    <ToastContext.Provider
      value={{
        toasts,
        showToast,
        removeToast,
        toast: toastHelpers,
        confirmState,
        confirm,
        closeConfirm,
      }}
    >
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <ConfirmModal confirmState={confirmState} closeConfirm={closeConfirm} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

/* Toast Container & Item Components */
interface ToastContainerProps {
  toasts: ToastMessage[];
  removeToast: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, removeToast }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );
};

interface ToastItemProps {
  toast: ToastMessage;
  onClose: () => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle2 size={20} className="toast-icon success" />;
      case 'error':
        return <XCircle size={20} className="toast-icon error" />;
      case 'warning':
        return <AlertTriangle size={20} className="toast-icon warning" />;
      case 'info':
      default:
        return <Info size={20} className="toast-icon info" />;
    }
  };

  return (
    <div className={`toast-card toast-${toast.type}`}>
      <div className="toast-content">
        <div className="toast-icon-wrapper">{getIcon()}</div>
        <div className="toast-text-group">
          {toast.title && <div className="toast-title">{toast.title}</div>}
          <div className="toast-message">{toast.message}</div>
        </div>
        <button className="toast-close-btn" onClick={onClose} aria-label="Close notification">
          <X size={16} />
        </button>
      </div>
      {toast.duration && toast.duration > 0 && (
        <div
          className="toast-progress-bar"
          style={{ animationDuration: `${toast.duration}ms` }}
        />
      )}
    </div>
  );
};

/* Custom Confirmation Modal (Replaces browser window.confirm) */
interface ConfirmModalProps {
  confirmState: ConfirmOptions | null;
  closeConfirm: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ confirmState, closeConfirm }) => {
  const [loading, setLoading] = useState(false);

  if (!confirmState) return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await confirmState.onConfirm();
    } catch (err) {
      console.error('Confirmation handler error', err);
    } finally {
      setLoading(false);
      closeConfirm();
    }
  };

  const handleCancel = () => {
    if (confirmState.onCancel) {
      confirmState.onCancel();
    }
    closeConfirm();
  };

  const variant = confirmState.variant || 'danger';

  return (
    <div className="modal-overlay toast-confirm-overlay" onClick={handleCancel}>
      <div
        className="modal-container toast-confirm-card"
        style={{ maxWidth: '420px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="toast-confirm-header">
          <div className={`toast-confirm-icon-badge ${variant}`}>
            <AlertCircle size={24} />
          </div>
          <div>
            <h3 className="modal-title">{confirmState.title || 'Confirm Action'}</h3>
            <p className="toast-confirm-message">{confirmState.message}</p>
          </div>
        </div>

        <div className="modal-footer" style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={handleCancel} disabled={loading}>
            {confirmState.cancelText || 'Cancel'}
          </button>
          <button
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleConfirm}
            disabled={loading}
            style={variant === 'danger' ? { backgroundColor: '#ef4444', color: '#fff', border: 'none' } : undefined}
          >
            {loading ? 'Processing...' : (confirmState.confirmText || 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
