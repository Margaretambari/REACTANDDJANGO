import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import {Outlet} from 'react-router-dom';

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
                📚 LibraryHub
            </Link>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                {user && (
                    <>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ margin: 0, fontSize: '14px', fontWeight: '500' }}>{user.email}</p>
                            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#d1d5db' }}>
                                {user.role}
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
                            }}
                        >
                            Logout
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
};

export const Sidebar = ({ role, activeLink }) => {
    const menuItems = {
        LIBRARIAN: [
            { label: 'Dashboard', path: '/librarian/dashboard', icon: '📊' },
            { label: 'Inventory', path: '/librarian/inventory', icon: '📦' },
            { label: 'Patrons', path: '/librarian/patrons', icon: '👥' },
            { label: 'Loans', path: '/librarian/loans', icon: '📤' },
            { label: 'Reservations', path: '/librarian/reservations', icon: '⏰' },
            { label: 'Fines', path: '/librarian/fines', icon: '💰' },
            { label: 'Fine Settings', path: '/librarian/fine-settings', icon: '⚙️' },
            { label: 'Activity Logs', path: '/librarian/logs', icon: '📋' },
        ],
        TEACHER: [
            { label: 'Catalog', path: '/student/catalog', icon: '📚' },
            { label: 'My Loans', path: '/student/loans', icon: '📖' },
            { label: 'Reservations', path: '/student/reservations', icon: '⏰' },
            { label: 'Fines', path: '/student/fines', icon: '💰' },
        ],
        STUDENT: [
            { label: 'Catalog', path: '/student/catalog', icon: '📚' },
            { label: 'My Loans', path: '/student/loans', icon: '📖' },
            { label: 'Reservations', path: '/student/reservations', icon: '⏰' },
            { label: 'Fines', path: '/student/fines', icon: '💰' },
        ],
    };

    const items = menuItems[role] || [];

    return (
        <aside
            style={{
                backgroundColor: '#f3f4f6',
                width: '250px',
                borderRight: '1px solid #e5e7eb',
                minHeight: 'calc(100vh - 64px)',
                padding: '20px 0',
            }}
        >
            <nav>
                {items.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 20px',
                            color: activeLink === item.path ? '#3b82f6' : '#374151',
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
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (activeLink !== item.path) {
                                e.currentTarget.style.backgroundColor = 'transparent';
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
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
            <Navbar user={user} />
            <div style={{ display: 'flex', flex: 1 }}>
                <Sidebar role={user?.role} activeLink={location.pathname} />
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
