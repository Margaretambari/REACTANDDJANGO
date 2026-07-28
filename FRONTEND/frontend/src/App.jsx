import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/Layout';
import { useAuth } from './hooks/useAuth';
import {
    LibrarianDashboard, LibrarianInventory, LibrarianLoans, LibrarianFines,
    LibrarianReservations, LibrarianPatrons, LibrarianLogs, LibrarianFineSettings,
    LibrarianDepartments
} from './pages/Librarian/LibrarianPages';
import { RoleManagement } from './pages/RoleManagement';
import { UserManagement } from './pages/UserManagement';
import Login from './pages/login_new';
import { StudentCatalog, StudentLoans, StudentReservations, StudentFines } from './pages/Student/StudentPages';

const normalizePerm = (value) => [true, 'true', 'True', 'TRUE', 1, '1'].includes(value);

const HomeRedirect = () => {
    const { user } = useAuth();
    const perms = user?.permissions || {};
    if (normalizePerm(perms.is_admin_level) || normalizePerm(perms.can_manage_books) || normalizePerm(perms.can_manage_loans) ||
        normalizePerm(perms.can_manage_fines) || normalizePerm(perms.can_manage_users) || normalizePerm(perms.can_view_reports) ||
        normalizePerm(perms.can_manage_settings) || normalizePerm(perms.can_manage_departments)) {
        return <Navigate to="/librarian/dashboard" replace />;
    }
    if (normalizePerm(perms.can_borrow_books)) {
        return <Navigate to="/student/catalog" replace />;
    }
    return <Navigate to="/login" replace />;
};

const PermissionRoute = ({ children, permission }) => {
    const { user } = useAuth();
    if (!normalizePerm(user?.permissions?.[permission])) {
        return <Navigate to="/librarian/dashboard" replace />;
    }
    return children;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />

                {/* Home */}
                <Route path="/" element={
                    <ProtectedRoute>
                        <HomeRedirect />
                    </ProtectedRoute>
                } />

                {/* Librarian nested routes - AppLayout uses Outlet */}
                <Route path="/librarian" element={
                    <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
                        <AppLayout />
                    </RoleProtectedRoute>
                }>
                    <Route index element={<Navigate to="/librarian/dashboard" replace />} />
                    <Route path="dashboard" element={<LibrarianDashboard />} />
                    <Route path="inventory" element={<LibrarianInventory />} />
                    <Route path="patrons" element={<LibrarianPatrons />} />
                    <Route path="loans" element={<LibrarianLoans />} />
                    <Route path="reservations" element={<LibrarianReservations />} />
                    <Route path="fines" element={<LibrarianFines />} />
                    <Route path="logs" element={<LibrarianLogs />} />
                    <Route path="fine-settings" element={
                        <PermissionRoute permission="can_manage_settings">
                            <LibrarianFineSettings />
                        </PermissionRoute>
                    } />
                    <Route path="user-management" element={
                        <PermissionRoute permission="can_manage_users">
                            <UserManagement />
                        </PermissionRoute>
                    } />
                    <Route path="departments" element={
                        <PermissionRoute permission="can_manage_departments">
                            <LibrarianDepartments />
                        </PermissionRoute>
                    } />
                    <Route path="roles" element={
                        <PermissionRoute permission="is_admin_level">
                            <RoleManagement />
                        </PermissionRoute>
                    } />
                    <Route path="*" element={<Navigate to="/librarian/dashboard" replace />} />
                </Route>

                {/* Student nested routes */}
                <Route path="/student" element={
                    <ProtectedRoute >
                        <AppLayout />
                    </ProtectedRoute>
                }>
                    <Route index element={<Navigate to="/student/catalog" replace />} />
                    <Route path="catalog" element={<StudentCatalog />} />
                    <Route path="loans" element={<StudentLoans />} />
                    <Route path="reservations" element={<StudentReservations />} />
                    <Route path="fines" element={<StudentFines />} />
                    <Route path="dashboard" element={<Navigate to="/student/catalog" replace />} />
                    <Route path="*" element={<Navigate to="/student/catalog" replace />} />
                </Route>

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}

export default App;