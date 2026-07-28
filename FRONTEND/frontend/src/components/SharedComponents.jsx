import { getStatusColor } from '../utils/helpers';
import { useState } from 'react';
import {
    BookOpen,
} from 'lucide-react';

export const StatusBadge = ({ status, children }) => {
    const bgColor = getStatusColor(status);
    return (
        <span
            style={{
                backgroundColor: bgColor,
                color: 'white',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: '500',
                display: 'inline-block',
            }}
        >
            {children || status}
        </span>
    );
};

export const BookCard = ({ book, onSelect }) => {
    const [hovered, setHovered] = useState(false);

    const handleCardClick = () => {
        onSelect && onSelect(book, 'view');
    };
    
    return (
        <div
            style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: '#fff',
                boxShadow: hovered ? '0 4px 6px rgba(0, 0, 0, 0.18)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
                cursor: 'pointer',
                transition: 'all 0.25s',
                transform: hovered ? 'translateY(-2px)' : 'translateY(0)',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                overflow: 'hidden',
            }}
            onClick={handleCardClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
        

    


            {/* Card content */}
            <div style={{
                backgroundColor: book.cover_image ? 'transparent' : '#f3f4f6',
                height: '280px',
                borderRadius: '4px',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9ca3af',
                fontSize: '36px',
                fontWeight: 'bold',
                overflow: 'hidden',
            }}>
                {book.cover_image ? (
                    <img
                        src={book.cover_image}
                        alt={book.title}
                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                ) : (
                <BookOpen size={72} color="#9ca3af" />
                )}
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                {book.title}
            </h3>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
                flex: 1,
            }}>
                <StatusBadge status={book.genre}>{book.genre}</StatusBadge>
                {book.available_copies !== undefined && (
                    <p style={{ margin: 0, fontSize: '14px', color: '#10b981', fontWeight: '500' }}>
                        Available: {book.available_copies}
                    </p>
                )}
            </div>

{/* Action buttons */}
            <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '12px' }}>
                {book.available_copies > 0 ? (
                    <>
                        <button
                            onClick={(e) => { e.stopPropagation(); onSelect && onSelect(book, 'checkout'); }}
                            style={{
                                flex: 1,
                                padding: '8px',
                                backgroundColor: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: '600',
                                fontSize: '13px',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#3b82f6'}
                        >
                            Checkout
                        </button>
                        <button
                            onClick={(e) => { e.stopPropagation(); onSelect && onSelect(book, 'reserve'); }}
                            style={{
                                flex: 1,
                                padding: '8px 12px',
                                backgroundColor: '#6b7280',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontWeight: '600',
                                fontSize: '13px',
                                cursor: 'pointer',
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#4b5563'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#6b7280'}
                        >
                            Reserve
                        </button>
                    </>
                ) : (
                    <button disabled style={{
                        flex: 1, padding: '8px 12px', backgroundColor: '#4b5563',
                        color: '#9ca3af', border: 'none', borderRadius: '6px',
                        fontWeight: '600', fontSize: '13px', cursor: 'not-allowed',
                    }}>
                        Not Available
                    </button>
                )}
            </div>
        </div>
    );
};

export const LoadingSpinner = ({ fullScreen = false }) => {
    const spinnerStyle = {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: fullScreen ? '100vh' : '200px',
    };

    return (
        <div style={spinnerStyle}>
            <div
                style={{
                    border: '3px solid #f3f4f6',
                    borderTop: '3px solid #3b82f6',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    animation: 'spin 1s linear infinite',
                }}
            />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export const SearchBar = ({ onSearch, placeholder = 'Search...' }) => {
    return (
        <input
            type="text"
            placeholder={placeholder}
            onChange={(e) => onSearch?.(e.target.value)}
            style={{
                width: '100%',
                padding: '12px 16px',
                fontSize: '16px',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                boxSizing: 'border-box',
            }}
        />
    );
};

export const FilterSidebar = ({ filters, onFilterChange }) => {
    return (
        <div style={{ padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: '600' }}>Filters</h3>
            {Object.entries(filters).map(([key, values]) => (
                <div key={key} style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '8px' }}>
                        {key}
                    </label>
                    <select
                        onChange={(e) => onFilterChange?.(key, e.target.value)}
                        style={{
                            width: '100%',
                            padding: '8px',
                            border: '1px solid #d1d5db',
                            borderRadius: '4px',
                        }}
                    >
                        <option value="">All</option>
                        {values.map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>
            ))}
        </div>
    );
};

export const AlertBox = ({ type = 'info', message }) => {
    const colors = {
        success: { bg: '#d1fae5', border: '#10b981', text: '#065f46' },
        error: { bg: '#fee2e2', border: '#ef4444', text: '#991b1b' },
        warning: { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
        info: { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' },
    };

    const colors_obj = colors[type] || colors.info;

    return (
        <div
            style={{
                backgroundColor: colors_obj.bg,
                borderLeft: `4px solid ${colors_obj.border}`,
                padding: '12px 16px',
                borderRadius: '4px',
                color: colors_obj.text,
                marginBottom: '16px',
            }}
        >
            {message}
        </div>
    );
};

export const DataTable = ({ columns, data, loading = false, onRowClick }) => {
    if (loading) return <LoadingSpinner />;

    if (!data || data.length === 0) {
        return <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280' }}>No data available</div>;
    }

    return (
        <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                style={{
                                    padding: '12px 16px',
                                    textAlign: 'left',
                                    fontWeight: '600',
                                    fontSize: '14px',
                                    color: '#111',
                                }}
                            >
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, idx) => (
                        <tr
                            key={idx}
                            onClick={() => onRowClick?.(row)}
                            style={{
                                borderBottom: '1px solid #e5e7eb',
                                cursor: onRowClick ? 'pointer' : 'default',
                                transition: 'background-color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                                if (onRowClick) e.currentTarget.style.backgroundColor = '#f9fafb';
                            }}
                            onMouseLeave={(e) => {
                                if (onRowClick) e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                        >
                            {columns.map((col) => (
                                <td
                                    key={col.key}
                                    style={{
                                        padding: '12px 16px',
                                        fontSize: '14px',
                                        color: '#374151',
                                    }}
                                >
                                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export const Button = ({ children, primary = false, danger = false, loading = false, ...props }) => {
    const bgColor = danger ? '#ef4444' : primary ? '#3b82f6' : '#e5e7eb';
    const textColor = danger || primary ? 'white' : '#111';
    const hoverBg = danger ? '#dc2626' : primary ? '#2563eb' : '#d1d5db';

    return (
        <button
            {...props}
            disabled={loading}
            style={{
                backgroundColor: bgColor,
                color: textColor,
                border: 'none',
                padding: '10px 20px',
                borderRadius: '6px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                transition: 'background-color 0.2s',
                opacity: loading ? 0.7 : 1,
                ...props.style,
            }}
            onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.backgroundColor = hoverBg;
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = bgColor;
            }}
        >
            {loading ? 'Loading...' : children}
        </button>
    );
};

export const StatsCard = ({ title, value, icon = '', delta }) => {
    return (
         <div
            style={{
                background: 'linear-gradient(135deg, #F4F5F7 100%)',
                borderRadius: '16px',
                padding: '20px 24px',
                color: 'black',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: '0 4px 20px rgba(102, 126, 234, 0.25)',
                border: '2px solid transparent',
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 8px 30px rgba(102, 126, 234, 0.35)';
                e.currentTarget.style.borderColor = '#3b82f6';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.25)';
                e.currentTarget.style.borderColor = 'transparent';

            }}
        >
            <div
                style={{
                    fontSize: '28px',
                    lineHeight: 1,
                    
                    padding: '10px',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#e8f0fe',
                    color: '#1a73e8',
                }}
            >
                {icon}
            </div>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', opacity: 0.85, fontWeight: 500, letterSpacing: '0.3px' }}>{title}</div>
                <div style={{ fontSize: '26px', fontWeight: '700', color: 'black' }}>{value}</div>
            </div>
            {delta !== undefined && (
                <div style={{ 
                    fontSize: '13px', 
                    color: delta >= 0 ? '#a7f3d0' : '#fca5a5', 
                    fontWeight: 600,
                    background: 'rgba(255,255,255,0.15)',
                    padding: '4px 12px',
                    borderRadius: '20px',
                }}>
                    {delta >= 0 ? `+${delta}` : delta}
                </div>
            )}
        </div>
    );
};
