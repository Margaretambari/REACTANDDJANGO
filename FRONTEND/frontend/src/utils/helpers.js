// Local storage helpers for auth
export const setAuthTokens = (accessToken, refreshToken) => {
    localStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
};

export const getAccessToken = () => localStorage.getItem('access_token');
export const getRefreshToken = () => localStorage.getItem('refresh_token');

export const clearAuthTokens = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('userRole');
};

export const isAuthenticated = () => {
    return !!localStorage.getItem('access_token');
};

// Role checks
export const isLibrarian = (user) => user?.role === 'LIBRARIAN';
export const isTeacher = (user) => user?.role === 'TEACHER';
export const isStudent = (user) => user?.role === 'STUDENT';
export const isPatron = (user) => user?.role === 'STUDENT' || user?.role === 'TEACHER';

// Format date
export const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

// Format currency
export const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(amount);
};

export const getApiErrorMessage = (errorData) => {
    if (!errorData) return null;
    if (typeof errorData === 'string') return errorData;
    if (Array.isArray(errorData)) return errorData.join(' ');
    const messages = [];
    for (const [key, value] of Object.entries(errorData)) {
        if (Array.isArray(value)) {
            messages.push(`${key}: ${value.join(' ')}`);
        } else if (typeof value === 'object' && value !== null) {
            const nested = getApiErrorMessage(value);
            if (nested) messages.push(`${key}: ${nested}`);
        } else {
            messages.push(`${key}: ${value}`);
        }
    }
    return messages.join(' | ');
};

// Get status badge color
export const getStatusColor = (status) => {
    const colors = {
        AVAILABLE: '#10b981',
        BORROWED: '#3b82f6',
        RESERVED: '#f59e0b',
        LOST: '#ef4444',
        DAMAGED: '#6366f1',
        ACTIVE: '#10b981',
        RETURNED: '#6b7280',
        OVERDUE: '#ef4444',
        PENDING: '#f59e0b',
        FULFILLED: '#10b981',
        EXPIRED: '#6b7280',
        CANCELLED: '#ef4444',
    };
    return colors[status] || '#6b7280';
};

// Calculate days difference
export const daysUntil = (dateString) => {
    const today = new Date();
    const date = new Date(dateString);
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};
