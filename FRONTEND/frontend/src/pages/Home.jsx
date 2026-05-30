
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { LoadingSpinner } from '../components/SharedComponents';
import '../App.css';

export default function Home() {
    const { user, isAuthenticated, loading } = useAuth();

   

    const getUserRole = () => {
        if (!user?.role) return null;
        const roleMap = {
            'STUDENT': 'Student',
            'TEACHER': 'Teacher',
            'LIBRARIAN': 'Librarian',
            'ADMIN': 'Administrator'
        };
        return roleMap[user.role.toUpperCase()] || user.role;
    };

    const userRole = getUserRole();
    const displayName = user?.username || user?.email || 'User';
    const welcomeText = userRole ? `Welcome ${userRole} ${displayName}` : `Welcome ${displayName}`;

    
    if (loading) {
        return (
            <div className="home-page">
                <div className="home-card">
                    <LoadingSpinner />
                    <p style={{ marginTop: '20px', color: '#6b7280' }}>Checking authentication...</p>
                </div>
            </div>
        );
    }

    return (
    
            <div className="home-card">
                {isAuthenticated && user ? (
                    <>
                        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                            <div style={{ 
                                fontSize: '48px', 
                                marginBottom: '16px',
                                display: 'inline-block',
                                padding: '20px',
                                backgroundColor: '#f3f4f6',
                                borderRadius: '50%'
                            }}>
                                {userRole === 'Librarian' ? '📚' : userRole === 'Student' ? '🎓' : userRole === 'Teacher' ? '👨‍🏫' : '👤'}
                            </div>
                        </div>
                        <h1 className="home-title">{welcomeText}</h1>
                        <p className="home-sub">
                            You are logged in as <strong>{displayName}</strong>
                            {userRole && <span> with role <strong>{userRole}</strong></span>}.
                        </p>
                        
                        <div style={{ 
                            display: 'flex', 
                            gap: '12px', 
                            justifyContent: 'center',
                            marginTop: '24px',
                            marginBottom: '24px',
                            flexWrap: 'wrap'
                        }}>
                            {userRole === 'Librarian' && (
                                <>
                                    <Link className="home-btn primary" to="/librarian/dashboard">
                                        Go to Dashboard
                                    </Link>
                                    <Link className="home-btn secondary" to="/librarian/inventory">
                                        Manage Inventory
                                    </Link>
                                </>
                            )}
                            {(userRole === 'Student' || userRole === 'Teacher') && (
                                <>
                                    <Link className="home-btn primary" to="/student/catalog">
                                        Browse Catalog
                                    </Link>
                                    <Link className="home-btn secondary" to="/student/loans">
                                        My Loans
                                    </Link>
                                </>
                            )}
                        </div>
                    </>
                 ) : (
                       
                    
                
                    <>
                        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📚</div>
                        </div>
                        <h1 className="home-title">Welcome to Library Hub</h1>
                        <p className="home-sub">
                            Your centralized library management system. Browse books, manage loans, 
                            and track your reading journey. Please login or register to continue.
                        </p>
                        <div className="home-actions">
                            <Link className="home-btn primary" to="/login">Login</Link>
                            <Link className="home-btn secondary" to="/register">Register</Link>
                        </div>
                        
                        <div style={{ 
                            marginTop: '32px', 
                            paddingTop: '24px', 
                            borderTop: '1px solid #e5e7eb',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                            gap: '20px',
                            textAlign: 'left'
                        }}>
                            <div>
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>📖</div>
                                <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>Browse Catalog</h3>
                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Search and discover books</p>
                            </div>
                            <div>
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔄</div>
                                <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>Manage Loans</h3>
                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Track borrowed books</p>
                            </div>
                            <div>
                                <div style={{ fontSize: '24px', marginBottom: '8px' }}>💰</div>
                                <h3 style={{ fontSize: '14px', fontWeight: '600', margin: '0 0 4px 0' }}>Handle Fines</h3>
                                <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Manage your fees easily</p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        

    );
}