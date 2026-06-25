import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

/* ── Password strength ── */
function getPasswordStrength(password) {
    if (!password) return null;
    const checks = {
        length:    password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number:    /[0-9]/.test(password),
        symbol:    /[^A-Za-z0-9]/.test(password),
    };
    const score = Object.values(checks).filter(Boolean).length;
    const hints = [];
    if (!checks.length)    hints.push('at least 8 characters');
    if (!checks.uppercase) hints.push('an uppercase letter');
    if (!checks.lowercase) hints.push('a lowercase letter');
    if (!checks.number)    hints.push('a number');
    if (!checks.symbol)    hints.push('a special character');

    let label, color;
    if (score <= 2) { label = 'Weak';   color = '#ef4444'; }
    else if (score <= 3) { label = 'Fair';   color = '#f59e0b'; }
    else if (score <= 4) { label = 'Good';   color = '#3b82f6'; }
    else                 { label = 'Strong'; color = '#10b981'; }

    const hint = hints.length
        ? `${label} — add: ${hints.join(', ')}.`
        : '✓ Strong password';

    return { label, color, hint, score };
}

/* ── Toast ── */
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
            animation: 'rhSlideIn 0.3s ease',
        }}>
            <span style={{ fontSize: '18px', lineHeight: 1 }}>⚠️</span>
            <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', marginBottom: '2px' }}>Registration failed</strong>
                <span style={{ opacity: 0.9 }}>{message}</span>
            </div>
            <button onClick={onClose} style={{
                background: 'none', border: 'none', color: 'white',
                cursor: 'pointer', fontSize: '18px', lineHeight: 1, padding: 0, opacity: 0.8,
            }}>×</button>
            <style>{`@keyframes rhSlideIn { from { transform: translateX(110%); opacity:0; } to { transform: translateX(0); opacity:1; } }`}</style>
        </div>
    );
}

/* ── Eye icon ── */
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

/* ── Left panel illustration ── */
function RegisterIllustration() {
    return (
        <svg viewBox="0 0 300 260" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', maxWidth: '280px' }}>


        </svg>
    );
}

/* ── Styles ── */
const styles = `
    .rh-root * { box-sizing: border-box; margin: 0; padding: 0; }

    .rh-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #0f1e35;
        padding: 24px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    }

    .rh-card {
        width: 100%;
        max-width: 900px;
        display: flex;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 32px 80px rgba(0,0,0,0.45);
    }

    /* ── Left panel ── */
    .rh-left {
        width: 38%;
        background: linear-gradient(160deg, #1a3a6b 0%, #0f2347 60%, #0a1a35 100%);
        padding: 44px 32px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        position: relative;
        overflow: hidden;
        flex-shrink: 0;
    }

    .rh-left::before {
        content: '';
        position: absolute;
        bottom: -40px; left: -40px;
        width: 180px; height: 180px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(245,158,11,0.10) 0%, transparent 70%);
        pointer-events: none;
    }

    .rh-brand {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .rh-brand-icon {
        width: 36px; height: 36px;
        background: #f59e0b;
        border-radius: 8px;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0;
    }

    .rh-brand-name {
        font-size: 20px;
        font-weight: 700;
        color: #ffffff;
        letter-spacing: 0.01em;
    }

    .rh-illustration-wrap {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px 0;
    }

    .rh-tagline {
        color: rgba(255,255,255,0.65);
        font-size: 13px;
        line-height: 1.7;
    }

    .rh-tagline strong {
        display: block;
        color: rgba(255,255,255,0.9);
        font-size: 15px;
        margin-bottom: 4px;
    }

    /* ── Right panel ── */
    .rh-right {
        flex: 1;
        background: #ffffff;
        padding: 36px 40px 40px;
        overflow-y: auto;
    }

    .rh-title {
        font-size: 24px;
        font-weight: 700;
        color: #0f172a;
        margin-bottom: 4px;
        letter-spacing: -0.01em;
    }

    .rh-subtitle {
        color: #64748b;
        font-size: 13px;
        margin-bottom: 26px;
        line-height: 1.6;
    }

    .rh-row {
        display: flex;
        gap: 14px;
    }

    .rh-field {
        margin-bottom: 16px;
        flex: 1;
    }

    .rh-label {
        display: block;
        font-size: 11.5px;
        font-weight: 600;
        color: #374151;
        text-transform: uppercase;
        letter-spacing: 0.07em;
        margin-bottom: 6px;
    }

    .rh-input-wrap { position: relative; }

    .rh-input {
        width: 100%;
        padding: 10px 13px;
        border: 1.5px solid #e2e8f0;
        border-radius: 8px;
        font-size: 13.5px;
        color: #0f172a;
        background: #f8fafc;
        transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
        outline: none;
    }

    .rh-input:focus {
        border-color: #1a3a6b;
        background: #ffffff;
        box-shadow: 0 0 0 3px rgba(26,58,107,0.1);
    }

    .rh-input.has-icon { padding-right: 40px; }

    .rh-input::placeholder { color: #9ca3af; }

    .rh-eye {
        position: absolute; right: 11px; top: 50%;
        transform: translateY(-50%);
        cursor: pointer; color: #94a3b8;
        display: flex; align-items: center;
        transition: color 0.2s;
    }
    .rh-eye:hover { color: #475569; }

    .rh-hint {
        margin: 4px 0 0;
        font-size: 11.5px;
        color: #64748b;
        line-height: 1.5;
    }

    .rh-strength-text {
        margin-top: 4px;
        font-size: 11.5px;
        font-weight: 500;
    }

    .rh-match-text {
        margin-top: 4px;
        font-size: 11.5px;
        font-weight: 500;
    }

    .rh-btn {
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
        margin-top: 6px;
    }

    .rh-btn:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 8px 24px rgba(26,58,107,0.28);
    }

    .rh-btn:disabled { opacity: 0.65; cursor: not-allowed; }

    .rh-footer {
        text-align: center;
        font-size: 13px;
        color: #64748b;
        margin-top: 20px;
    }

    .rh-footer a {
        color: #1a3a6b;
        font-weight: 600;
        text-decoration: none;
    }
    .rh-footer a:hover { text-decoration: underline; }

    @media (max-width: 700px) {
        .rh-card { flex-direction: column; }
        .rh-left { width: 100%; padding: 28px 24px 20px; }
        .rh-illustration-wrap { display: none; }
        .rh-right { padding: 28px 24px 32px; }
        .rh-row { flex-direction: column; gap: 0; }
    }
`;

/* ── Component ── */
export default function Register() {
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', email: '',
        username: '', role: 'STUDENT', password1: '', password2: '', reg_number: '',
    });
    const [toast, setToast] = useState(null);
    const [showPassword1, setShowPassword1] = useState(false);
    const [showPassword2, setShowPassword2] = useState(false);
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setToast(null);

        if (formData.password1 !== formData.password2) {
            setToast({ message: 'Passwords do not match.' });
            return;
        }

        const strength = getPasswordStrength(formData.password1);
        if (strength?.label === 'Weak') {
            setToast({ message: `Password is too weak. ${strength.hint}` });
            return;
        }

        try {
            await register(formData);
            navigate('/student/catalog');
        } catch (err) {
            const data = err.response?.data;
            let msg = 'Something went wrong. Please try again.';
            if (data) {
                if (typeof data === 'string') msg = data;
                else if (data.detail) msg = data.detail;
                else {
                    const parts = Object.entries(data).map(([field, errors]) => {
                        const errText = Array.isArray(errors) ? errors.join(' ') : String(errors);
                        return `${field}: ${errText}`;
                    });
                    msg = parts.join(' | ');
                }
            }
            setToast({ message: msg });
        }
    };

    const strength = getPasswordStrength(formData.password1);

    return (
        <>
            <style>{styles}</style>
            <div className="rh-root">
                <div className="rh-page">
                    <div className="rh-card">

                        {/* ── Left panel ── */}
                        <div className="rh-left">
                            <div className="rh-brand">
                                <div className="rh-brand-icon">
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1a3a6b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                                    </svg>
                                </div>
                                <span className="rh-brand-name">LibraryHub</span>
                            </div>

                            <div className="rh-illustration-wrap">
                                <RegisterIllustration />
                            </div>

                            <div className="rh-tagline">
                                <strong>Start your reading journey.</strong>
                                Create an account to access thousands of books and manage your borrowing history.
                            </div>
                        </div>

                        {/* ── Right panel ── */}
                        <div className="rh-right">
                            <h1 className="rh-title">Create account</h1>
                            <p className="rh-subtitle">Fill in your details below to get started.</p>

                            <form onSubmit={handleSubmit}>
                                {/* Name row */}
                                <div className="rh-row">
                                    <div className="rh-field">
                                        <label className="rh-label">First Name</label>
                                        <input className="rh-input" type="text" name="first_name"
                                            value={formData.first_name} onChange={handleChange}
                                            placeholder="Margaret" required autoComplete="given-name" />
                                    </div>
                                    <div className="rh-field">
                                        <label className="rh-label">Last Name</label>
                                        <input className="rh-input" type="text" name="last_name"
                                            value={formData.last_name} onChange={handleChange}
                                            placeholder="Chizi" required autoComplete="family-name" />
                                    </div>
                                </div>

                                {/* Email + Username row */}
                                <div className="rh-row">
                                    <div className="rh-field">
                                        <label className="rh-label">Email</label>
                                        <input className="rh-input" type="email" name="email"
                                            value={formData.email} onChange={handleChange}
                                            placeholder="your@email.com" required autoComplete="email" />
                                    </div>
                                    <div className="rh-field">
                                        <label className="rh-label">Username</label>
                                        <input className="rh-input" type="text" name="username"
                                            value={formData.username} onChange={handleChange}
                                            placeholder="your_username" required autoComplete="username" />
                                    </div>
                                </div>

                                {/* Role + Reg Number row */}
                                <div className="rh-row">
                                    <div className="rh-field" style={{ flex: '0 0 140px' }}>
                                        <label className="rh-label">Role</label>
                                        <select className="rh-input" name="role"
                                            value={formData.role} onChange={handleChange}>
                                            <option value="STUDENT">Student</option>
                                            <option value="TEACHER">Teacher</option>
                                        </select>
                                    </div>
                                    <div className="rh-field">
                                        <label className="rh-label">Registration Number</label>
                                        <input className="rh-input" type="text" name="reg_number"
                                            value={formData.reg_number} onChange={handleChange}
                                            placeholder="CS/66886/23" required autoComplete="off" />
                                        <p className="rh-hint">Format: DEPT/NUMBER/YEAR — CS · LW · MD · BS · ED</p>
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="rh-field">
                                    <label className="rh-label">Password</label>
                                    <div className="rh-input-wrap">
                                        <input
                                            className="rh-input has-icon"
                                            type={showPassword1 ? 'text' : 'password'}
                                            name="password1" value={formData.password1}
                                            onChange={handleChange}
                                            placeholder="••••••••" required autoComplete="new-password"
                                        />
                                        <span className="rh-eye" onClick={() => setShowPassword1(p => !p)}>
                                            <EyeIcon visible={showPassword1} />
                                        </span>
                                    </div>
                                    {formData.password1 && strength && (
                                        <p className="rh-strength-text" style={{ color: strength.color }}>
                                            {strength.hint}
                                        </p>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div className="rh-field">
                                    <label className="rh-label">Confirm Password</label>
                                    <div className="rh-input-wrap">
                                        <input
                                            className="rh-input has-icon"
                                            type={showPassword2 ? 'text' : 'password'}
                                            name="password2" value={formData.password2}
                                            onChange={handleChange}
                                            placeholder="••••••••" required autoComplete="new-password"
                                        />
                                        <span className="rh-eye" onClick={() => setShowPassword2(p => !p)}>
                                            <EyeIcon visible={showPassword2} />
                                        </span>
                                    </div>
                                    {formData.password2 && (
                                        <p className="rh-match-text" style={{
                                            color: formData.password1 === formData.password2 ? '#10b981' : '#ef4444'
                                        }}>
                                            {formData.password1 === formData.password2
                                                ? '✓ Passwords match'
                                                : '✗ Passwords do not match'}
                                        </p>
                                    )}
                                </div>

                                <button type="submit" className="rh-btn" disabled={loading}>
                                    {loading ? 'Creating account…' : 'Create account'}
                                </button>
                            </form>

                            <p className="rh-footer">
                                Already have an account?{' '}
                                <Link to="/login">Sign in</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            {toast && <Toast message={toast.message} onClose={() => setToast(null)} />}
        </>
    );
}
