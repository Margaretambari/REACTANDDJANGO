// components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import {} from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { LoadingSpinner } from './SharedComponents';

export const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!isAuthenticated) {
        console.log('Not authenticated, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    return children;
};

export const RoleProtectedRoute = ({ children, allowedRoles = [] }) => {
    const { user, isAuthenticated, loading } = useAuth();

    console.log('RoleProtectedRoute Check:', { 
        loading, 
        isAuthenticated, 
        userRole: user?.role,
        allowedRoles 
    });

    if (loading) {
        return <LoadingSpinner fullScreen />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!user) {
        console.warn('User object missing despite authentication');
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles.length > 0) {
        const userRoleUpper = user?.role?.toUpperCase();
        const allowedRolesUpper = allowedRoles.map(role => role.toUpperCase());

        if (!allowedRolesUpper.includes(userRoleUpper)) {
            console.warn(`Access denied. Role: ${user?.role}, Allowed: ${allowedRoles}`);
            return <Navigate to="/" replace />;
        }
    }

    return children;
};
