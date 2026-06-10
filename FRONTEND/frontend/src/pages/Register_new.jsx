import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import {BookOpen} from 'lucide-react';


function getPasswordStrength(password) {
    if (!password) return null;
    const checks = {
        length:     password.length >= 8,
        uppercase:  /[A-Z]/.test(password),
        lowercase:  /[a-z]/.test(password),
        number:     /[0-9]/.test(password),
        symbol:     /[^A-Za-z0-9]/.test(password),
    };
    const score = Object.values(checks).filter(Boolean).length;

     const hints = [];
    if (!checks.length)    hints.push('at least 8 characters');
    if (!checks.uppercase) hints.push('an uppercase letter');
    if (!checks.lowercase) hints.push('a lowercase letter');
    if (!checks.number)    hints.push('a number');
    if (!checks.symbol)    hints.push('a special character');

    let label, color;
    if (score <= 2) { label= 'Weak'; color= '#ef4444'; }
    else if (score <= 3) { label= 'Fair'; color= '#f59e0b'; }
    else if (score <= 4) { label= 'Good'; color= '#3b82f6'; }
    else                 { label = 'Strong'; color = '#10b981'; }

    const hint = hints.length
        ? `Password is ${label.toLowerCase()}. Try adding: ${hints.join(', ')}.`
        : 'Password is strong!';

    return { label, color, hint, score };
}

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
                <strong style={{ display: 'block', marginBottom: '2px' }}>Registration failed</strong>
                <span style={{ opacity: 0.9 }}>{message}</span>
            </div>
            <button onClick={onClose} style={{
                background: 'none', border: 'none', color: 'white',
                cursor: 'pointer', fontSize: '18px', lineHeight: 1, padding: 0,
                opacity: 0.8,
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

export default function Register() {
    const [formData, setFormData] = useState({
        first_name:  '',
        last_name:   '',
        email: '',
        username: '',
        role: 'STUDENT',
        password1: '',
        password2: '',
        reg_number: '',
        
    });
    const [toast, setToast] = useState(null);
    const [showPassword1, setShowPassword1] = useState(false);
    const [showPassword2, setShowPassword2] = useState(false);
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData(
            prev => ({ ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setToast(null);

        if (formData.password1 !== formData.password2) {
            setToast('Passwords do not match');
            return;
        }

        const strength = getPasswordStrength(formData.password1);
        if (strength && strength.label === 'Weak') {
            setToast({ message: `Registration failed: password is too weak. ${strength.hint}` });
            return;
        }

        try {
            await register(formData);
            navigate('/student/catalog');
        } catch (err) {
            const data = err.response?.data;
            let msg = 'Something went wrong. Please try again.';

            if (data) {
                if (typeof data === 'string') {
                    msg = data;
                } else if (data.detail) {
                    msg = data.detail;
                } else {
                    // e.g. { email: ['already exists'], reg_number: ['already in use'] }
                    const parts = Object.entries(data)
                        .map(([field, errors]) => {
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
        <div className="register-page">
            <div className="register-card">
                <h1> <BookOpen size={32} color="#ffffff" />
                     LibraryHub
                </h1>
                <p className="subtitle">
                    Create your account
                </p>

                <form onSubmit={handleSubmit}>
                     <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                                            <div style={{ flex: 1 }}>
                                                <label>First Name</label>
                                                <input type="text" name="first_name" value={formData.first_name}
                                                    onChange={handleChange} placeholder="Maggie" required autoComplete="given-name"
                                                    style={{}} />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <label>Last Name</label>
                                                <input type="text" name="last_name" value={formData.last_name}
                                                    onChange={handleChange} placeholder="Amber" required autoComplete="family-name"
                                                    style={{}} />
                                            </div>
                                        </div>
                    
                                        {/* Email */}
                                        <div style={{ marginBottom: '16px' }}>
                                            <label>Email</label>
                                            <input type="email" name="email" value={formData.email}
                                                onChange={handleChange} placeholder="your@email.com" required autoComplete="email"
                                                style={{}} />
                                        </div>
                    
                                        {/* Username */}
                                        <div style={{ marginBottom: '16px' }}>
                                            <label>Username</label>
                                            <input type="text" name="username" value={formData.username}
                                                onChange={handleChange} placeholder="your_username" required autoComplete="username"
                                                style={{}} />
                                        </div>
                    
                                        {/* Role */}
                                        <div style={{ marginBottom: '16px' }}>
                                            <label>Role</label>
                                            <select name="role" value={formData.role} onChange={handleChange} style={{}}>
                                                <option value="STUDENT">Student</option>
                                                <option value="TEACHER">Teacher</option>
                                            </select>
                                        </div>
                    
                                        {/* Registration Number */}
                                        <div style={{ marginBottom: '16px' }}>
                                            <label>Registration Number</label>
                                            <input type="text" name="reg_number" value={formData.reg_number}
                                                onChange={handleChange}
                                                placeholder="e.g. CS/66886/23"
                                                required
                                                autoComplete="off"
                                                style={{}} />
                                            <p className="field-hint">
                                                Format: <strong>DEPT/NUMBER/YEAR</strong> — e.g. <strong>CS/00100/23</strong>.
                                                Departments: CS · LW · MD · BS · ED
                                            </p>
                                        </div>
                    
                                        {/* Password */}
                                        <div style={{ marginBottom: '16px' }}>
                                            <label>Password</label>
                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type={showPassword1 ? 'text' : 'password'}
                                                    name="password1"
                                                    value={formData.password1}
                                                    onChange={handleChange}
                                                    placeholder="••••••••"
                                                    autoComplete="new-password"
                                                    required
                                                    style={{ borderColor: formData.password2
                                                        ? formData.password1 === formData.password2 ? '#10b981' : '#ef4444'
                                                        : 'rgba(255,255,255,0.35)' }}
                                                />
                                                <span onClick={() => setShowPassword1(p => !p)} style={{
                                                    position: 'absolute', right: '10px', top: '50%',
                                                    transform: 'translateY(-50%)', cursor: 'pointer', userSelect: 'none',
                                                }}>
                                                    <EyeIcon visible={showPassword1} />
                                                </span>
                                            </div>
                    
                                            {/* Descriptive password feedback */}
                                            {formData.password1 && strength && (
                                                <div style={{ marginTop: '8px' }}>
                                                    {/* Full sentence hint instead of just "Weak password" */}
                                                    <p style={{ margin: 0, fontSize: '12px', color: strength.color, fontWeight: '500' }}>
                                                        {strength.hint}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                    
                                        {/* Confirm Password */}
                                        <div style={{ marginBottom: '24px' }}>
                                            <label>Confirm Password</label>
                                            <div style={{ position: 'relative' }}>
                                                <input
                                                    type={showPassword2 ? 'text' : 'password'}
                                                    name="password2"
                                                    value={formData.password2}
                                                    onChange={handleChange}
                                                    placeholder="••••••••"
                                                    autoComplete="new-password"
                                                    required
                                                    style={{ borderColor: formData.password1 && strength ? strength.color : 'rgba(255,255,255,0.35)' }}
                                                />
                                                <span onClick={() => setShowPassword2(p => !p)} style={{
                                                    position: 'absolute', right: '10px', top: '50%',
                                                    transform: 'translateY(-50%)', cursor: 'pointer', userSelect: 'none',
                                                }}>
                                                    <EyeIcon visible={showPassword2} />
                                                </span>
                                            </div>
                                            {/* Match feedback */}
                                            {formData.password2 && (
                                                <p style={{ margin: '4px 0 0 0', fontSize: '12px', fontWeight: '500',
                                                    color: formData.password1 === formData.password2 ? '#10b981' : '#ef4444' }}>
                                                    {formData.password1 === formData.password2
                                                        ? '✓ Passwords match'
                                                        : '✗ Passwords do not match'}
                                                </p>
                                            )}
                                        </div>
                    
                                        <button type="submit" disabled={loading}>
                                          
                                            {loading ? 'Registering...' : 'Register'}
                                        </button>
                                    </form>
                    
                                    <p className="footer">
                                        Already have an account?{' '}
                                        <Link to="/login">
                                            Login here
                                        </Link>
                                    </p>
                                </div>
                    
                                {/* Toast notification */}
                                {toast && <Toast message={toast.message} onClose={() => setToast(null)} />}
                            </div>
                        );
                    }
                    