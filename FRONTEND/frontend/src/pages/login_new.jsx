import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

function Toast({ message, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 5000);
        return () => clearTimeout(t);
    }, [onClose]);

    return (
        <div style={{
            position: 'fixed', bottom: '24px', right: '24px',
            backgroundColor: '#7f1d1d', color: 'white',
            padding: '14px 20px', borderRadius: '10px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
            fontSize: '14px', maxWidth: '360px', zIndex: 9999,
            display: 'flex', alignItems: 'flex-start', gap: '12px',
            animation: 'lhSlideIn 0.3s ease',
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
            <style>{`@keyframes lhSlideIn { from { transform: translateX(110%); opacity:0; } to { transform: translateX(0); opacity:1; } }`}</style>
        </div>
    );
}

function EyeIcon({ visible }) {
    return visible ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 4.411m0 0L21 21" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
    );
}

function LibraryIllustration() {
    return (
        <svg viewBox="0 0 320 280" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', maxWidth: '300px' }}>

        </svg>
    );
}

const styles = `
    .lh-root * { box-sizing: border-box; margin: 0; padding: 0; }

    .lh-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #0f1e35;
        padding: 24px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    .lh-card {
        width: 100%;
        max-width: 860px;
        min-height: 520px;
        display: flex;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 32px 80px rgba(0,0,0,0.45);
    }

    /* ── Left panel ── */
    .lh-left {
        width: 42%;
        background: linear-gradient(160deg, #1a3a6b 0%, #0f2347 60%, #0a1a35 100%);
        padding: 44px 36px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
    }

    .lh-left::before {
        content: '';
        position: absolute;
        top: -60px; right: -60px;
        width: 200px; height: 200px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%);
        pointer-events: none;
    }

    .lh-brand {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .lh-brand-icon {
        width: 36px; height: 36px;
        background: #f59e0b;
        border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
    }

    .lh-brand-name {
        font-size: 20px;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: 0.01em;
    }

    .lh-illustration-wrap {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px 0;
    }

    .lh-tagline {
        color: rgba(255,255,255,0.65);
        font-size: 13px;
        line-height: 1.7;
    }

    .lh-tagline strong {
        display: block;
        color: rgba(255,255,255,0.9);
        font-size: 15px;
        margin-bottom: 4px;
    }

    /* ── Right panel ── */
    .lh-right {
        flex: 1;
        background: #ffffff;
        padding: 48px 44px;
        display: flex;
        flex-direction: column;
        justify-content: center;
    }

    .lh-title {
        font-size: 26px;
        font-weight: 700;
        color: #0f172a;
        margin-bottom: 6px;
        letter-spacing: -0.01em;
    }

    .lh-subtitle {
        color: #64748b;
        font-size: 14px;
        margin-bottom: 32px;
        line-height: 1.6;
    }

    .lh-field {
        margin-bottom: 20px;
    }

    .lh-label {
        display: block;
        font-size: 12px;
        font-weight: 600;
        color: #374151;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        margin-bottom: 7px;
    }

    .lh-input-wrap {
        position: relative;
    }

    .lh-input {
        width: 100%;
        padding: 11px 14px;
        border: 1.5px solid #e2e8f0;
        border-radius: 8px;
        font-size: 14px;
        color: #0f172a;
        background: #f8fafc;
        transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        outline: none;
    }

    .lh-input:focus {
        border-color: #1a3a6b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(26,58,107,0.1);
    }

    .lh-input.has-icon { padding-right: 42px; }

    .lh-eye {
        position: absolute;
        right: 12px; top: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        color: #94a3b8;
        display: flex; align-items: center;
        transition: color 0.2s;
    }
    .lh-eye:hover { color: #475569; }

    .lh-btn {
        width: 100%;
        padding: 13px;
        border: none;
        border-radius: 9px;
        background: linear-gradient(135deg, #1a3a6b 0%, #2563eb 100%);
        color: white;
        font-size: 15px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
        letter-spacing: 0.01em;
    }

    .lh-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 8px 24px rgba(26,58,107,0.28);
    }

    .lh-btn:disabled { opacity: 0.65; cursor: not-allowed; }

    .lh-btn-arrow {
        width: 18px; height: 18px;
        transition: transform 0.2s;
    }
    .lh-btn:hover:not(:disabled) .lh-btn-arrow { transform: translateX(3px); }

    .lh-divider {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 22px 0;
        color: #cbd5e1;
        font-size: 12px;
    }
    .lh-divider::before, .lh-divider::after {
        content: '';
        flex: 1;
        height: 1px;
        background: #e2e8f0;
    }

    .lh-footer {
        text-align: center;
        font-size: 13px;
        color: #64748b;
    }

    .lh-footer a {
        color: #1a3a6b;
        font-weight: 600;
        text-decoration: none;
    }
    .lh-footer a:hover { text-decoration: underline; }

    @media (max-width: 660px) {
        .lh-card { flex-direction: column; }
        .lh-left { width: 100%; padding: 32px 28px 24px; }
        .lh-illustration-wrap { display: none; }
        .lh-right { padding: 32px 28px; }
    }
`;

function ForcePasswordChangeModal({ onSuccess }) {
    const [form, setForm] = useState({ new_password: '', confirm_password: '' });
    const [show1, setShow1] = useState(false);
    const [show2, setShow2] = useState(false);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    const getStrength = (pw) => {
        let score = 0;
        if (pw.length >= 8) score++;
        if (/[A-Z]/.test(pw)) score++;
        if (/[0-9]/.test(pw)) score++;
        if (/[^A-Za-z0-9]/.test(pw)) score++;
        return score;
    };

    const strength = getStrength(form.new_password);
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
    const strengthColor = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981'][strength];
    

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (form.new_password !== form.confirm_password) {
            setError('Passwords do not match.');
            return;
        }
        if (strength < 3) {
            setError('Password is too weak. Use uppercase, numbers, and 8+ characters.');
            return;
        }
        setSaving(true);
        try {
            const { authService } = await import('../services/libraryService');
            await authService.changePassword(form);
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.new_password?.[0] || err.response?.data?.detail || 'Failed to change password.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{
            position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
        }}>
            <div style={{
                backgroundColor: 'white', borderRadius: '16px', padding: '36px',
                width: '420px', boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
            }}>
                <div style={{ marginBottom: '24px' }}>
                    <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>
                        Set your password
                    </h2>
                    <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>
                        This is your first login. Please set a new password to continue.
                    </p>
                </div>

                {error && (
                    <div style={{ backgroundColor: '#fee2e2', borderLeft: '4px solid #ef4444', padding: '10px 14px', borderRadius: '6px', color: '#991b1b', fontSize: '13px', marginBottom: '16px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '7px' }}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show1 ? 'text' : 'password'}
                                value={form.new_password}
                                onChange={e => setForm(f => ({ ...f, new_password: e.target.value }))}
                                required
                                style={{ width: '100%', padding: '11px 40px 11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                            />
                            <span onClick={() => setShow1(p => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                                <EyeIcon visible={show1} />
                            </span>
                        </div>
                        {form.new_password && (
                            <div style={{ marginTop: '6px' }}>
                                <div style={{ height: '4px', borderRadius: '2px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${(strength / 4) * 100}%`, backgroundColor: strengthColor, transition: 'all 0.3s' }} />
                                </div>
                                <span style={{ fontSize: '11px', color: strengthColor, fontWeight: '600' }}>{strengthLabel}</span>
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '7px' }}>
                            Confirm Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type={show2 ? 'text' : 'password'}
                                value={form.confirm_password}
                                onChange={e => setForm(f => ({ ...f, confirm_password: e.target.value }))}
                                required
                                style={{ width: '100%', padding: '11px 40px 11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                            />
                            <span onClick={() => setShow2(p => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                                <EyeIcon visible={show2} />
                            </span>
                        </div>
                    </div>

                    <button type="submit" disabled={saving} style={{
                        width: '100%', padding: '13px', border: 'none', borderRadius: '9px',
                        background: 'linear-gradient(135deg, #1a3a6b 0%, #2563eb 100%)',
                        color: 'white', fontSize: '15px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer',
                        opacity: saving ? 0.7 : 1,
                    }}>
                        {saving ? 'Saving...' : 'Set Password & Continue'}
                    </button>
                </form>
            </div>
        </div>
    );
}
export default function Login() {
    const [formData, setFormData] = useState({ reg_number: '', password: '' });
    const [toast, setToast] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const { login, loading } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    const [showPasswordChange, setShowPasswordChange] = useState(false);
    const [pendingNavigation, setPendingNavigation] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setToast(null);
        try {
            const userData = await login(formData.reg_number, formData.password);
            const perms = userData?.permissions || {};

            let destination = '/';
            if (perms.is_admin_level || perms.can_manage_books || perms.can_manage_loans ||
                perms.can_manage_fines || perms.can_manage_users ||
                perms.can_manage_settings || perms.can_manage_departments) {
                destination = '/librarian/dashboard';
            } else if (perms.can_view_reports && !perms.can_borrow_books) {
                destination = '/librarian/dashboard';
            } else if (perms.can_borrow_books) {
                destination = '/student/catalog';
            }

            if (userData?.must_change_password) {
                setPendingNavigation(destination);
                setShowPasswordChange(true);
            } else {
                navigate(destination);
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
        <>
            <style>{styles}</style>
            <div className="lh-root">
                <div className="lh-page">
                    <div className="lh-card">

                        {/* ── Left panel ── */}
                        <div className="lh-left">
                            <div className="lh-brand">
                                <div className="lh-brand-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a3a6b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                    </svg>
                                </div>
                                <span className="lh-brand-name">LibraryHub</span>
                            </div>

                            <div className="lh-illustration-wrap">
                                <LibraryIllustration />
                            </div>

                            <div className="lh-tagline">
                                <strong>Your campus library, online.</strong>
                                Browse the catalog, borrow books, track your loans — all in one place.
                            </div>
                        </div>

                        {/* ── Right panel ── */}
                        <div className="lh-right">
                            <h1 className="lh-title">Sign in</h1>
                            <p className="lh-subtitle">Enter your registration number and password to continue.</p>

                            <form onSubmit={handleSubmit}>
                                <div className="lh-field">
                                    <label className="lh-label">Registration Number</label>
                                    <input
                                        className="lh-input"
                                        type="text"
                                        name="reg_number"
                                        value={formData.reg_number}
                                        onChange={handleChange}
                                        placeholder="e.g. CS/66886/23"
                                        autoComplete="username"
                                        required
                                    />
                                </div>

                                <div className="lh-field" style={{ marginBottom: '28px' }}>
                                    <label className="lh-label">Password</label>
                                    <div className="lh-input-wrap">
                                        <input
                                            className="lh-input has-icon"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="••••••••"
                                            autoComplete="current-password"
                                            required
                                        />
                                        <span className="lh-eye" onClick={() => setShowPassword(p => !p)}>
                                            <EyeIcon visible={showPassword} />
                                        </span>
                                    </div>
                                </div>

                                <button type="submit" className="lh-btn" disabled={loading}>
                                    {loading ? 'Signing in…' : 'Sign in'}
                                    {!loading && (
                                        <svg className="lh-btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M5 12h14M12 5l7 7-7 7" />
                                        </svg>
                                    )}
                                </button>
                            </form>

                    
                        </div>
                    </div>
                </div>
            </div>
            {toast && <Toast message={toast.message} onClose={() => setToast(null)} />}
                {showPasswordChange && (
                    <ForcePasswordChangeModal onSuccess={() => {
                        setShowPasswordChange(false);
                        navigate(pendingNavigation);
                    }} />
                )}
        </>
    );
}
