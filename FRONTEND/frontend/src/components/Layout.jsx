import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import {Outlet} from 'react-router-dom';
import {
    LayoutDashboard, Package, Users, ClipboardList,
    Clock, Banknote, Settings, ScrollText,
    BookOpen, BookMarked, LogOut, Building2, Shield
} from 'lucide-react';

export const Navbar = ({ user }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav
            style={{
                backgroundColor: '#1f2937',
                color: 'white',
                padding: '0 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '64px',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                zIndex: 1000,
                width: '100%',
                boxSizing: 'border-box',
            }}
        >
            <Link
                to="/"
                style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: 'white',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                }}
            >
                <BookOpen size={28} color="#3b82f6" />
                 LibraryHub
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                {user && (
                    <>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontSize: '14px', fontWeight: '500' }}>{user.email}</p>
                            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#d1d5db' }}>
                                {user.role === 'LIBRARIAN' && !user.department ? 'ADMIN' : user.role}
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            style={{
                                backgroundColor: '#ef4444',
                                color: 'white',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <LogOut size={16} />
                            Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
};

export const Sidebar = ({ role, activeLink, user }) => {
    const perms = user?.permissions || {};
    const normalizedRole = (role || '').toUpperCase();
    const normalizePerm = (value) => [true, 'true', 'True', 'TRUE', 1, '1'].includes(value);
    const isLibrarianRole = ['LIBRARIAN', 'ADMIN'].includes(normalizedRole) ||
        normalizePerm(perms.can_manage_books) ||
        normalizePerm(perms.can_manage_loans) ||
        normalizePerm(perms.can_manage_fines) ||
        normalizePerm(perms.can_manage_users) ||
        normalizePerm(perms.can_manage_departments) ||
        normalizePerm(perms.can_manage_settings) ||
        normalizePerm(perms.can_view_reports);

    const menuItems = {
        LIBRARIAN: [
            { label: 'Dashboard', path: '/librarian/dashboard', icon:<LayoutDashboard size={18} />, show: true },
            { label: 'Inventory', path: '/librarian/inventory', icon:<Package size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_books) },
            { label: 'Users', path: '/librarian/patrons', icon: <Users size={18} />, show: isLibrarianRole && (normalizePerm(perms.can_manage_loans) || normalizePerm(perms.can_manage_books)) },
            { label: 'Loans', path: '/librarian/loans', icon:<ClipboardList size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_loans) },
            { label: 'Reservations', path: '/librarian/reservations', icon:<Clock size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_loans) },
            { label: 'Fines', path: '/librarian/fines', icon: <Banknote size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_fines) },
            { label: 'Settings', path: '/librarian/fine-settings', icon: <Settings size={18} />,  show: isLibrarianRole && normalizePerm(perms.can_manage_settings) },
            { label: 'Activity Logs', path: '/librarian/logs', icon:<ScrollText size={18} />,  show: isLibrarianRole && normalizePerm(perms.can_view_reports) },
            { label: 'Account Management', path: '/librarian/user-management', icon:<Users size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_users) },
            { label: 'Departments', path: '/librarian/departments', icon: <Building2 size={18} />, show: isLibrarianRole && normalizePerm(perms.can_manage_departments) },
            { label: 'Role Management', path: '/librarian/roles', icon: <Shield size={18} />, show: isLibrarianRole && normalizePerm(perms.is_admin_level) },
            { label: 'Catalog', path: '/student/catalog', icon: <BookOpen size={18} />, show: isLibrarianRole && normalizePerm(perms.can_borrow_books) },
            { label: 'My Loans', path: '/student/loans', icon: <BookMarked size={18} />, show: isLibrarianRole && normalizePerm(perms.can_borrow_books) },
            { label: 'My Reservations', path: '/student/reservations', icon: <Clock size={18} />, show: isLibrarianRole && normalizePerm(perms.can_borrow_books) },
            { label: 'My Fines', path: '/student/fines', icon: <Banknote size={18} />, show: isLibrarianRole && normalizePerm(perms.can_borrow_books) },
        ],  
        TEACHER: [
            { label: 'Catalog', path: '/teacher/catalog', icon: <BookOpen size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'My Loans', path: '/teacher/loans', icon:<BookMarked size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'Reservations', path: '/teacher/reservations', icon: <Clock size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'Fines', path: '/teacher/fines', icon: <Banknote size={18} />, show: normalizePerm(perms.can_borrow_books) },
        ],
        STUDENT: [
            { label: 'Catalog', path: '/student/catalog', icon: <BookOpen size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'My Loans', path: '/student/loans', icon:<BookMarked size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'Reservations', path: '/student/reservations', icon: <Clock size={18} />, show: normalizePerm(perms.can_borrow_books) },
            { label: 'Fines', path: '/student/fines', icon: <Banknote size={18} />, show: normalizePerm(perms.can_borrow_books) },
        ],
    };

    const isCustomRole = !['STUDENT', 'TEACHER', 'LIBRARIAN'].includes(normalizedRole);
    let baseItems = menuItems[normalizedRole] || [];
    if (isCustomRole) {
        baseItems = isLibrarianRole ? menuItems['LIBRARIAN'] : (normalizePerm(perms.can_borrow_books) ? menuItems['STUDENT'] : []);
    }
    if (baseItems.length === 0 && isLibrarianRole) {
        baseItems = menuItems['LIBRARIAN'];
    }
    if (baseItems.length === 0 && normalizePerm(perms.can_borrow_books)) {
        baseItems = menuItems['STUDENT'];
    }
    const items = baseItems.filter(item => item.show !== false);

    return (
        <aside
            style={{
                backgroundColor: '#1a3a6b',
                width: '250px',
                borderRight: '1px solid #e5e7eb',
                height: 'calc(100vh - 64px)',
                padding: '20px 0',
                position: 'sticky',
                top: '64px',
                overflowY: 'auto',
                flexShrink: 0,
            }}
        >
            <nav>
                {items.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        style={{                                                                              
                            display: 'flex',
                            alignItems: 'center                                                                                                                                                                                                                                                                                                                                                                                                                               ',
                            gap: '12px',
                            padding: '12px 20px',
                            color: activeLink === item.path ? '#3b82f6' : '#dbeafe',
                            textDecoration: 'none',
                            backgroundColor: activeLink === item.path ? '#dbeafe' : 'transparent',
                            borderLeft: activeLink === item.path ? '3px solid #3b82f6' : '3px solid transparent',
                            fontSize: '14px',
                            fontWeight: activeLink === item.path ? '600' : '500',
                            transition: 'all 0.2s',
                            cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                            if (activeLink !== item.path) {
                                e.currentTarget.style.backgroundColor = '#e5e7eb';
                                e.currentTarget.style.color = '#1a3a6b';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (activeLink !== item.path) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#dbeafe';
                            }
                        }}
                    >
                        <span>{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export const AppLayout = () => {
    const { user } = useAuth();
    const location = useLocation();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', paddingTop: '64px', backgroundColor: '#f8fafc'}}>
            <Navbar user={user} />
            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar role={user?.role} activeLink={location.pathname} user={user} />
                <main
                    style={{
                        flex: 1,
                        padding: '24px',
                        backgroundColor: '#f9fafb',
                        overflowY: 'auto',
                        minHeight: 'calc(100vh - 64px)',
                    }}
                >
                    <Outlet/>
                </main>
            </div>
        </div>
    );
};
