import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import {Outlet} from 'react-router-dom';
import {
    LayoutDashboard, Package, Users, ClipboardList,
    Clock, Banknote, Settings, ScrollText,
    BookOpen, BookMarked, LogOut, Building2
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
    const isHeadLibrarian = user?.role === 'LIBRARIAN' && !user?.department;

    
    const menuItems = {
        LIBRARIAN: [
            { label: 'Dashboard', path: '/librarian/dashboard', icon:<LayoutDashboard size={18} /> },
            { label: 'Inventory', path: '/librarian/inventory', icon:<Package size={18} />  },
            { label: 'Users', path: '/librarian/patrons', icon: <Users size={18} /> },
            { label: 'Loans', path: '/librarian/loans', icon:<ClipboardList size={18} /> },
            { label: 'Reservations', path: '/librarian/reservations', icon:<Clock size={18} /> },
            { label: 'Fines', path: '/librarian/fines', icon: <Banknote size={18} />},
            { label: 'Settings', path: '/librarian/fine-settings', icon: <Settings size={18} />, show: isHeadLibrarian },
            { label: 'Activity Logs', path: '/librarian/logs', icon:<ScrollText size={18} /> },
            { label: 'Account Management', path: '/librarian/user-management', icon:<Users size={18} />, show: isHeadLibrarian },
            { label: 'Departments', path: '/librarian/departments', icon: <Building2 size={18} />, show: isHeadLibrarian },
        ],
        TEACHER: [
            { label: 'Catalog', path: '/student/catalog', icon: <BookOpen size={18} /> },
            { label: 'My Loans', path: '/student/loans', icon:<BookMarked size={18} /> },
            { label: 'Reservations', path: '/student/reservations', icon: <Clock size={18} /> },
            { label: 'Fines', path: '/student/fines', icon: <Banknote size={18} /> },
        ],
        STUDENT: [
            { label: 'Catalog', path: '/student/catalog', icon: <BookOpen size={18} /> },
            { label: 'My Loans', path: '/student/loans', icon:<BookMarked size={18} /> },
            { label: 'Reservations', path: '/student/reservations', icon: <Clock size={18} /> },
            { label: 'Fines', path: '/student/fines', icon: <Banknote size={18} /> },
        ],
    };

    const items = (menuItems[role] || []).filter(item => item.show !== false);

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
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', paddingTop: '64px' }}>
            <Navbar user={user} />
            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar role={user?.role} activeLink={location.pathname} user={user} />
                <main
                    style={{
                        flex: 1,
                        padding: '24px',
                        backgroundColor: '#f9fafb',
                        overflowY: 'auto',
                    }}
                >
                    <Outlet/>
                </main>
            </div>
        </div>
    );
};
