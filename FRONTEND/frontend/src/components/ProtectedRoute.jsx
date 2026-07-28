// components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import {} from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { LoadingSpinner } from './SharedComponents';

export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    

    if (loading) return <LoadingSpinner fullScreen />;
        
    if (!isAuthenticated) return <Navigate to="/login" replace />;
        
    return children;
};

export const RoleProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, isAuthenticated, loading } = useAuth();

     if (loading) return <LoadingSpinner fullScreen />;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (!user) return <Navigate to="/login" replace />;

    if (allowedRoles.length > 0) {
    const perms = user?.permissions || {};
    const roleCode = user?.role?.toUpperCase();

    const effectiveRoles = new Set();

    // Permission-based role mapping
    if (perms.is_admin_level || perms.can_manage_books || perms.can_manage_loans ||
        perms.can_manage_fines || perms.can_manage_users || perms.can_manage_departments ||
        perms.can_manage_settings || perms.can_view_reports) {
        effectiveRoles.add('LIBRARIAN');
    }
    if (perms.can_borrow_books) {
        effectiveRoles.add('STUDENT');
        effectiveRoles.add('TEACHER');
    }
    // Always include actual role code
    if (roleCode) effectiveRoles.add(roleCode);
    if (roleCode === 'ADMIN') effectiveRoles.add('LIBRARIAN');

    const allowedUpper = allowedRoles.map(r => r.toUpperCase());
    const hasAccess = allowedUpper.some(r => effectiveRoles.has(r));

    if (!hasAccess) {
        // Smart redirect based on permissions
        if (perms.is_admin_level || perms.can_manage_books || perms.can_manage_loans) {
            return <Navigate to="/librarian/dashboard" replace />;
        }
        if (perms.can_borrow_books) {
            return <Navigate to="/student/catalog" replace />;
        }
        return <Navigate to="/" replace />;
    }
}

    return children;
};