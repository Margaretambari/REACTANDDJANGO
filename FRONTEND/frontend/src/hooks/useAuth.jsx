import { useState, useCallback, useEffect, createContext, useContext } from 'react';
import { authService } from '../services/libraryService';
import { setAuthTokens, clearAuthTokens, isAuthenticated as checkIsAuthenticated, getApiErrorMessage } from '../utils/helpers';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const hasValidTokens = checkIsAuthenticated();
    const isAuthenticated = !!user && hasValidTokens;

    const getCurrentUser = useCallback(async () => {
        if (!checkIsAuthenticated()) return null;
        try {
            const response = await authService.getUserInfo();
            const userData = response.data;
            setUser(userData);
            // Store role separately 
            localStorage.setItem('userRole', userData.role);
            return userData;
        } catch (error) {
            console.error('Failed to get current user:', error);
            clearAuthTokens();
            setUser(null);
            localStorage.removeItem('userRole');
            return null;
        }
    }, []); 

    useEffect(() => {
        const loadUser = async () => {
            if (checkIsAuthenticated()) {
                await getCurrentUser();
            }
            setLoading(false);
        };
        loadUser();
    }, [getCurrentUser]);
    

    const login = useCallback(async (reg_number, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.login(reg_number, password);
            const { user: userData, token } = response.data;
            setAuthTokens(token.access, token.refresh);
            setUser(userData);
            localStorage.setItem('userRole', userData.role);
            return userData;
        } catch (err) {
            const responseData = err.response?.data;
            const errorMsg = getApiErrorMessage(responseData) || err.message || 'Login failed';
            console.error('Login error response:', responseData || err);
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(async () => {
        try {
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
                await authService.logout(refreshToken);
            }
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            clearAuthTokens();
            setUser(null);
            localStorage.removeItem('userRole');
        }
    }, []);

    const register = useCallback(async ({       
        first_name,
        last_name,
        email,
        username,
        password1,
        password2,
        role = 'STUDENT',
        reg_number = '',
    }) => {
        setLoading(true);
        setError(null);
        try {
            const response = await authService.register({
                first_name,
                last_name,
                email,
                username,
                password1,
                password2,
                role,
                reg_number,
            });
            const { user: userData, token } = response.data;
            setAuthTokens(token.access, token.refresh);
            setUser(userData);
            localStorage.setItem('userRole', userData.role);
            return userData;
        } catch (err) {
            const responseData = err.response?.data;
            const errorMsg = getApiErrorMessage(responseData) || err.message || 'Registration failed';
            console.error('Register error response:', responseData || err);
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);
    const normalizePermission = useCallback((value) => {
        return [true, 'true', 'True', 'TRUE', 1, '1'].includes(value);
    }, []);

    const hasPermission = useCallback((permission) => {
        if (!user) return false;
        if (user.is_superuser) return true;
        return normalizePermission(user.permissions?.[permission]);
    }, [normalizePermission, user]);

    const hasAnyPermission = useCallback((permissions) => {
        if (!user) return false;
        if (user.is_superuser) return true;
        return permissions.some(p => normalizePermission(user.permissions?.[p]));
    }, [normalizePermission, user]);
    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, error, login, logout, register, getCurrentUser, hasPermission, hasAnyPermission }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useApi = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const request = useCallback(async (fn) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fn();
            setData(response.data);
            return response.data;
        } catch (err) {
            const errorMsg = err.response?.data?.detail || err.message || 'An error occurred';
            setError(errorMsg);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    return { data, loading, error, request };

};
export const useAuth = () => useContext(AuthContext);
