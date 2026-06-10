import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { BookOpen } from 'lucide-react';

function Toast({ message, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 5000);
        return () => clearTimeout(t);
    }, [onClose]);

    return (
        <div style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#991b1b',
            color: 'white',
            padding: '14px 20px',
            borderRadius: '8px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            fontSize: '14px',
            maxWidth: '360px',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            animation: 'slideIn 0.3s ease',
        }}>
            <span style={{ fontSize: '18px', lineHeight: 1 }}>⚠️</span>
            <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', marginBottom: '2px' }}>Login failed</strong>
                <span style={{ opacity: 0.9 }}>{message}</span>
            </div>
            <button onClick={onClose} style={{
                background: 'none', border: 'none', color: 'white',
                cursor: 'pointer', fontSize: '18px', lineHeight: 1, padding: 0, opacity: 0.8,
            }}>×</button>
            <style>{`@keyframes slideIn { from { transform: translateX(100%); opacity:0; } to { transform: translateX(0); opacity:1; } }`}</style>
        </div>
    );
}

function EyeIcon({ visible }) {
    return visible ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="#6b7280" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Login() {
    const [formData, setFormData] = useState({ reg_number: '', password: '' });
    const [toast, setToast] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setToast(null);
        try {
            const userData = await login(formData.reg_number, formData.password);
            const userRole = userData?.role?.toUpperCase();
            if (userRole === 'LIBRARIAN') {
                navigate('/librarian/dashboard');
            } else if (userRole === 'STUDENT' || userRole === 'TEACHER') {
                navigate('/student/catalog');
            } else {
                navigate('/');
            }
        } catch (err) {
            const data = err.response?.data;
            let msg = 'Invalid registration number or password.';
            if (data?.detail) msg = data.detail;
            else if (data?.non_field_errors) msg = data.non_field_errors.join(' ');
            setToast({ message: msg });
        }
    };

    return (
        <div className="login-page">
           <div className="login-card">
                <h1 style={{ margin: '0 0 8px 0', fontSize: '28px', fontWeight: 'bold', textAlign: 'center', color: '#111827' }}>
                    <BookOpen size={32} color="#ffffff" />
                     LibraryHub
                </h1>
                <p className="subtitle" style={{ textAlign: 'center' }}>
                    Login to your account
                </p>

                <form onSubmit={handleSubmit}>
                    {/* Registration Number */}
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px', color: '#111' }}>
                            Registration Number
                        </label>
                        <input
                            type="text"
                            name="reg_number"
                            value={formData.reg_number}
                            onChange={handleChange}
                            placeholder="e.g. CS/66886/23"
                            autoComplete="username"
                            required
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                fontSize: '14px',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', marginBottom: '6px', color: '#111' }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                required
                                style={{
                                    width: '100%',
                                    padding: '10px 40px 10px 12px',
                                    border: `1px solid ${
                                        formData.password.length === 0 ? '#d1d5db' :
                                        formData.password.length < 8  ? '#ef4444' : '#10b981'
                                    }`,
                                    borderRadius: '6px',
                                    fontSize: '14px',
                                    boxSizing: 'border-box',
                                }}
                            />
                            <span onClick={() => setShowPassword(p => !p)} style={{
                                position: 'absolute', right: '10px', top: '50%',
                                transform: 'translateY(-50%)', cursor: 'pointer', userSelect: 'none',
                            }}>
                                <EyeIcon visible={showPassword} />
                            </span>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} style={{
                        width: '100%',
                        padding: '10px 16px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '16px',
                        fontWeight: '600',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.7 : 1,
                    }}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="footer" style={{ textAlign: 'center' }}>
                    Don't have an account?{' '}
                    <Link to="/register" className="footer" style={{ textAlign: 'center' }}>
                        Register here
                    </Link>
                </p>
            </div>

            {toast && <Toast message={toast.message} onClose={() => setToast(null)} />}
        </div>
    );
}
