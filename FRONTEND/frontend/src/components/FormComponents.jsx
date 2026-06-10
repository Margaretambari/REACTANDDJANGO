import { Button } from './SharedComponents';

export const Modal = ({ isOpen, title, onClose, children, footer = null }) => {
    if (!isOpen) return null;

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
            }}
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                    maxWidth: '500px',
                    width: '90%',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#111827' }}>{title}</h2>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '24px',
                            cursor: 'pointer',
                            color: '#6b7280',
                        }}
                    >
                        ×
                    </button>
                </div>
                <div style={{ padding: '20px' }}>{children}</div>
                {footer && <div style={{ padding: '20px', borderTop: '1px solid #e5e7eb', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>{footer}</div>}
            </div>
        </div>
    );
};

export const FormField = ({ label, type = 'text', placeholder, value, onChange, error = null, ...props }) => {
    return (
        <div style={{ marginBottom: '16px' }}>
            {label && <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px', color: '#111' }}>{label}</label>}
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: error ? '1px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    backgroundColor: error ? '#fef2f2' : '#fff',
                }}
                {...props}
            />
            {error && <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#ef4444' }}>{error}</p>}
        </div>
    );
};

export const SelectField = ({ label, options, value, onChange, error = null, ...props }) => {
    return (
        <div style={{ marginBottom: '16px' }}>
            {label && <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px', color: '#111' }}>{label}</label>}
            <select
                value={value}
                onChange={onChange}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: error ? '1px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box',
                    backgroundColor: error ? '#fef2f2' : '#fff',
                }}
                {...props}
            >
                <option value="">Select an option</option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#ef4444' }}>{error}</p>}
        </div>
    );
};

export const ConfirmDialog = ({ isOpen, title, message, onConfirm, onCancel, danger = false }) => {
    return (
        <Modal
            isOpen={isOpen}
            title={title}
            onClose={onCancel}
            footer={
                <>
                    <Button onClick={onCancel}>Cancel</Button>
                    <Button primary={!danger} danger={danger} onClick={onConfirm}>
                        Confirm
                    </Button>
                </>
            }
        >
            <p>{message}</p>
        </Modal>
    );
};

export const NotificationToast = ({ message, type = 'info', onClose }) => {
    const bgColor = {
        success: '#d1fae5',
        error: '#fee2e2',
        warning: '#fef3c7',
        info: '#dbeafe',
    };

    const borderColor = {
        success: '#10b981',
        error: '#ef4444',
        warning: '#f59e0b',
        info: '#3b82f6',
    };

    return (
        <div
            style={{
                position: 'fixed',
                bottom: '20px',
                right: '20px',
                backgroundColor: bgColor[type],
                border: `2px solid ${borderColor[type]}`,
                borderRadius: '6px',
                padding: '16px 20px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                animation: 'slideIn 0.3s ease-out',
                zIndex: 2000,
            }}
        >
            <style>{`@keyframes slideIn { from { transform: translateX(400px); } to { transform: translateX(0); } }`}</style>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <span>{message}</span>
                <button
                    onClick={onClose}
                    style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '20px',
                        cursor: 'pointer',
                        color: borderColor[type],
                    }}
                >
                    ×
                </button>
            </div>
        </div>
    );
};

export const Card = ({ title, children, footer = null }) => {
    return (
        <div
            style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden',
            }}
        >
            {title && (
                <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>{title}</h3>
                </div>
            )}
            <div style={{ padding: '20px' }}>{children}</div>
            {footer && <div style={{ padding: '20px', borderTop: '1px solid #e5e7eb' }}>{footer}</div>}
        </div>
    );
};

export const StatsCard = ({ title, value, icon = '📊', trend = null, trendLabel = '' }) => {
    return (
        <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>{title}</p>
                    <p style={{ margin: 0, fontSize: '32px', fontWeight: '700', color: '#111' }}>{value}</p>
                    {trend && (
                        <p
                            style={{
                                margin: '8px 0 0 0',
                                fontSize: '12px',
                                color: trend > 0 ? '#10b981' : '#ef4444',
                                fontWeight: '500',
                            }}
                        >
                            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% {trendLabel}
                        </p>
                    )}
                </div>
                <div style={{ fontSize: '40px' }}>{icon}</div>
            </div>
        </Card>
    );
};
