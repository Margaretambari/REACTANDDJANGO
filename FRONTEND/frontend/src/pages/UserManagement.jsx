import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, Crown, CheckCircle} from 'lucide-react';
import { LoadingSpinner, AlertBox, StatsCard } from '../components/SharedComponents';
import { userManagementService, departmentService, roleService } from '../services/libraryService';

// ── Create User Modal ──────────────────────────────────────────────
const CreateUserModal = ({ departments, roles = [], onClose, onCreated }) => {
    const [form, setForm] = useState({ first_name: '', last_name: '', email: '', username: '', reg_number: '', role: 'STUDENT', department_code: '' });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [createdInfo, setCreatedInfo] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        // Validate reg number format before submitting
        if ((form.role === 'STUDENT' || form.role === 'TEACHER') && !form.reg_number) {
            setError('Registration number is required for Students and Teachers.');
            return;
        }
        if (form.reg_number && !/^[A-Z]{2,5}\/\d{3,6}\/\d{2}$/.test(form.reg_number)) {
            setError('Invalid registration number format. Use DEPT/NUMBER/YEAR — e.g. CS/00100/23');
            return;
        }

        setSaving(true);
        try {
            const res = await userManagementService.createUser(form);
            setCreatedInfo({ password: res.data.default_password, email: res.data.user.email });
        } catch (err) {
            const d = err.response?.data;
            setError(d ? Object.values(d).flat().join(' ') : err.message);
        } finally {
            setSaving(false);
        }
    };

    if (createdInfo) return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', width: '420px', textAlign: 'center' }}>
                <div style={{marginBottom: '16px', display: 'flex', justifyContent: 'center' }}>
                    <CheckCircle size={56} color="#10b981" />
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>User Created!</h2>
                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>Share these credentials with the user.</p>
                <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', marginBottom: '20px', textAlign: 'left' }}>
                    <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#166534' }}><strong>Email:</strong> {createdInfo.email}</p>
                    <p style={{ margin: 0, fontSize: '13px', color: '#166534' }}><strong>Default Password:</strong> <code style={{ backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: '4px', fontWeight: '700', color: '#166534' }}>{createdInfo.password}</code></p>
                </div>
                <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '20px' }}>The user will be prompted to change this password on first login.</p>
                <button onClick={() => { onCreated(); onClose(); }} style={{ width: '100%', padding: '11px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                    Done
                </button>
            </div>
        </div>
    );

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '520px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Create New User</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                </div>
                {error && <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '10px 14px', color: '#991b1b', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        {[
                            { label: 'First Name', key: 'first_name', placeholder: 'John' },
                            { label: 'Last Name', key: 'last_name', placeholder: 'Doe' },
                            { label: 'Email', key: 'email', placeholder: 'john@mail.com', type: 'email' },
                            { label: 'Username', key: 'username', placeholder: 'johndoe' },
                        ].map(({ label, key, placeholder, type = 'text' }) => (
                            <div key={key}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>{label}</label>
                                <input type={type} placeholder={placeholder} value={form[key]}
                                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                            </div>
                        ))}

                        {/* Reg Number with validation */}
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>
                                Reg Number {(form.role === 'STUDENT' || form.role === 'TEACHER') && <span style={{ color: '#ef4444' }}>*</span>}
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. CS/00100/23"
                                value={form.reg_number}
                                onChange={e => {
                                    const val = e.target.value.toUpperCase();
                                    setForm(f => ({ ...f, reg_number: val }));
                                }}
                                style={{
                                    width: '100%', padding: '9px 12px', boxSizing: 'border-box',
                                    border: form.reg_number && !/^[A-Z]{2,5}\/\d{3,6}\/\d{2}$/.test(form.reg_number)
                                        ? '1.5px solid #ef4444'
                                        : form.reg_number && /^[A-Z]{2,5}\/\d{3,6}\/\d{2}$/.test(form.reg_number)
                                        ? '1.5px solid #10b981'
                                        : '1px solid #d1d5db',
                                    borderRadius: '6px', fontSize: '14px',
                                    backgroundColor: 'white', color: '#111827',
                                }}
                            />
                            {/* Validation message */}
                            {form.reg_number && !/^[A-Z]{2,5}\/\d{3,6}\/\d{2}$/.test(form.reg_number) && (
                                <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    ✕ Format must be DEPT/NUMBER/YEAR — e.g. <strong>CS/00100/23</strong>, <strong>LW/00045/24</strong>
                                </p>
                            )}
                            {form.reg_number && /^[A-Z]{2,5}\/\d{3,6}\/\d{2}$/.test(form.reg_number) && (
                                <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    ✓ Valid format
                                </p>
                            )}
                            {!form.reg_number && (form.role === 'STUDENT' || form.role === 'TEACHER') && (
                                <p style={{ margin: '5px 0 0', fontSize: '12px', color: '#9ca3af' }}>
                                    Required format: DEPT/NUMBER/YEAR — e.g. CS/00100/23
                                </p>
                            )}
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Role</label>
                            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}>
                                {(roles || []).map(r => (
                                    <option key={r.code} value={r.code}>{r.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Department</label>
                            <select value={form.department_code} onChange={e => setForm(f => ({ ...f, department_code: e.target.value }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}>
                                <option value="">None / General</option>
                                {(departments || []).map(d => (
                                    <option key={d.code} value={d.code}>{d.name} ({d.code})</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#0f172a' }}>Cancel</button>
                        <button type="submit" disabled={saving} style={{ padding: '9px 20px', backgroundColor: saving ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px' }}>
                            {saving ? 'Creating...' : 'Create User'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ── Edit User Modal ────────────────────────────────────────────────
const EditUserModal = ({ user: targetUser, departments, roles = [], onClose, onSaved }) => {
    const [form, setForm] = useState({
        first_name: targetUser.first_name || '',
        last_name: targetUser.last_name || '',
        email: targetUser.email || '',
        username: targetUser.username || '',
        role: targetUser.role || 'STUDENT',
        department_code: targetUser.department_code || '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const roleOptions = roles.filter(r => !r.is_admin_level || r.code === targetUser.role);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            await userManagementService.editUser(targetUser.id, form);
            onSaved();
            onClose();
        } catch (err) {
            const d = err.response?.data;
            setError(d ? Object.values(d).flat().join(' ') : err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '480px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#111827' }}>Edit User</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                </div>
                {error && <div style={{ backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: '8px', padding: '10px 14px', color: '#991b1b', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        {[
                            { label: 'First Name', key: 'first_name' },
                            { label: 'Last Name', key: 'last_name' },
                            { label: 'Email', key: 'email', type: 'email' },
                            { label: 'Username', key: 'username' },
                        ].map(({ label, key, type = 'text' }) => (
                            <div key={key}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>{label}</label>
                                <input type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                    style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                            </div>
                        ))}
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Role</label>
                            <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}>
                                {(roleOptions || []).map(r => (
                                    <option key={r.code} value={r.code}>{r.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '5px' }}>Department</label>
                            <select value={form.department_code} onChange={e => setForm(f => ({ ...f, department_code: e.target.value }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}>
                                <option value="">None / General</option>
                                {(departments || []).map(d => (
                                    <option key={d.code} value={d.code}>{d.name} ({d.code})</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose} style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151' }}>Cancel</button>
                        <button type="submit" disabled={saving} style={{ padding: '9px 20px', backgroundColor: saving ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px' }}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
// ── User Records Modal ─────────────────────────────────────────────
const UserRecordsModal = ({ userId, onClose }) => {
    const [records, setRecords] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        userManagementService.getUserRecords(userId).then(res => {
            setRecords(res.data);
        }).catch(() => {}).finally(() => setLoading(false));
    }, [userId]);

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={onClose}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '680px', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>User Records</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                </div>
                {loading ? <LoadingSpinner /> : records ? (
                    <>
                        {/* User info */}
                        <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '14px 16px', marginBottom: '20px' }}>
                            <p style={{ margin: '0 0 4px', fontWeight: '600', fontSize: '16px', color: '#0f172a' }}>{records.user.first_name} {records.user.last_name}</p>
                            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{records.user.email} · {records.user.role} {records.user.department_name ? `· ${records.user.department_name}` : ''}</p>
                        </div>

                       
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
                            {[
                                { label: 'Total Loans', value: records.stats.total_loans, color: '#3b82f6' },
                                { label: 'Active', value: records.stats.active_loans, color: '#10b981' },
                                { label: 'Overdue', value: records.stats.overdue_loans, color: '#ef4444' },
                                { label: 'Returned', value: records.stats.returned_loans, color: '#6b7280' },
                                { label: 'Reservations', value: records.stats.total_reservations, color: '#8b5cf6' },
                                { label: 'Pending', value: records.stats.pending_reservations, color: '#f59e0b' },
                                { label: 'Fines', value: records.stats.total_fines, color: '#ef4444' },
                                { label: 'Unpaid', value: records.stats.unpaid_fines, color: '#dc2626' },
                            ].map(({ label, value, color }) => (
                                <div key={label} style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '22px', fontWeight: '700', color }}>{value}</div>
                                    <div style={{ fontSize: '11px', color: '#9ca3af', fontWeight: '500' }}>{label}</div>
                                </div>
                            ))}
                        </div>


                        {records.loans.length > 0 && (
                            <div>
                                <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: '600', color: '#374151' }}>Loan History</h3>
                                <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                                    {records.loans.slice(0, 8).map((loan, i) => (
                                        <div key={loan.id} style={{ padding: '10px 16px', borderBottom: i < records.loans.length - 1 ? '1px solid #f3f4f6' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>{loan.book_title}</p>
                                                <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>Due: {loan.due_date}</p>
                                            </div>
                                            <span style={{ backgroundColor: loan.is_overdue ? '#fee2e2' : loan.status === 'RETURNED' ? '#dbeafe' : '#dcfce7', color: loan.is_overdue ? '#991b1b' : loan.status === 'RETURNED' ? '#1e40af' : '#166534', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '600' }}>
                                                {loan.is_overdue ? 'OVERDUE' : loan.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {records.reservations.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                                <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: '600', color: '#374151' }}>Reservations</h3>
                                <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                                    {records.reservations.map((res, i) => (
                                        <div key={res.id} style={{
                                            padding: '10px 16px',
                                            borderBottom: i < records.reservations.length - 1 ? '1px solid #f3f4f6' : 'none',
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                        }}>
                                            <div>
                                                <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>
                                                    {res.book_title}
                                                </p>
                                                <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>
                                                    Reserved: {res.request_date ? new Date(res.request_date).toLocaleDateString() : 'N/A'}
                                                    {res.expiry_date ? ` · Expires: ${new Date(res.expiry_date).toLocaleDateString()}` : ''}
                                                    {res.queue_position ? ` · Queue #${res.queue_position}` : ''}
                                                </p>
                                            </div>
                                            <span style={{
                                                backgroundColor:
                                                    res.status === 'PENDING' ? '#fef3c7' :
                                                    res.status === 'FULFILLED' ? '#dcfce7' :
                                                    res.status === 'CANCELLED' ? '#fee2e2' : '#f3f4f6',
                                                color:
                                                    res.status === 'PENDING' ? '#92400e' :
                                                    res.status === 'FULFILLED' ? '#166534' :
                                                    res.status === 'CANCELLED' ? '#991b1b' : '#374151',
                                                padding: '3px 10px', borderRadius: '10px',
                                                fontSize: '11px', fontWeight: '600',
                                            }}>
                                                {res.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                ) : <p style={{ color: '#9ca3af' }}>No records found.</p>}
            </div>
        </div>
    );
};

export const UserManagement = () => {
    const {isAuthenticated, hasPermission } = useAuth();
    const [allUsers, setAllUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [viewingRecordsId, setViewingRecordsId] = useState(null);
    const [togglingId, setTogglingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [openMenuId, setOpenMenuId] = useState(null);
    const [roles, setRoles] = useState([]);

    const canManageUsers = hasPermission('can_manage_users');

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [usersRes, deptsRes, rolesRes] = await Promise.all([
                userManagementService.getAllUsers(),
                departmentService.getAll(),
                roleService.getAll(),
            ]);
            const users = usersRes.data.results || usersRes.data || [];
            const depts = deptsRes.data.results || deptsRes.data || [];
            const rolesData = rolesRes.data.results || rolesRes.data || [];
            setAllUsers(users);
            setDepartments(depts);
            setRoles(rolesData);
        } catch (err) {
            setError('Failed to load data: ' + err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (canManageUsers) {
            loadData();
        }
    }, [canManageUsers, loadData]);

    useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleToggleActive = async (userId) => {
        setTogglingId(userId);
        try {
            const res = await userManagementService.toggleActive(userId);
            setSuccess(res.data.message);
            loadData();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError('Failed to toggle user: ' + err.message);
        } finally {
            setTogglingId(null);
        }
    };

    if (!isAuthenticated) return <Navigate to="/login" />;
    if (!canManageUsers) return <Navigate to="/librarian/dashboard" />;
    if (loading) return <LoadingSpinner fullScreen />;

    const filtered = allUsers.filter(u =>
        u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.last_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const roleColor = (role, isAdmin) => {
        if (role === 'LIBRARIAN' && isAdmin) return { bg: '#fce7f3', color: '#9d174d' };
        if (role === 'LIBRARIAN') return { bg: '#fef3c7', color: '#92400e' };
        if (role === 'TEACHER') return { bg: '#dbeafe', color: '#1e40af' };
        return { bg: '#f3f4f6', color: '#374151' };
    };

    return (
        <div>
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, #3b82f6 100%)', borderRadius: '16px', padding: '28px 32px', marginBottom: '28px', color: 'white', boxShadow: '0 4px 20px rgba(59,130,246,0.25)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px', color: '#111827' }}>
                        <Crown size={32} color="#f59e0b" /> User Management
                    </h1>
                    <p style={{ margin: '4px 0 0', color: 'black', fontSize: '14px' }}>ADMIN Control Panel — Manage users and roles</p>
                </div>
                <button onClick={() => setShowCreateModal(true)} style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <UserPlus size={18} /> Create User
                </button>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} />}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                <StatsCard title="Total Users" value={allUsers.length} icon={<Users size={28} color="#1a73e8" />} />
                <StatsCard title="Librarians" value={allUsers.filter(u => u.role === 'LIBRARIAN').length} icon={<UserCheck size={28} color="#1a73e8" />} />
                <StatsCard title="Students" value={allUsers.filter(u => u.role === 'STUDENT').length} icon={<UserPlus size={28} color="#1a73e8" />} />
                <StatsCard title="Teachers" value={allUsers.filter(u => u.role === 'TEACHER').length} icon={<Crown size={28} color="#1a73e8" />} />
            </div>

 
            <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', marginBottom: '20px' }} />


            <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                            {['#', 'Name', 'Email', 'Reg Number', 'Role', 'Department', 'Status', 'Actions'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((u, i) => {
                            const isAdmin = u.role === 'LIBRARIAN' && !u.department_code;
                            const rc = roleColor(u.role, isAdmin);
                            return (
                                <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#9ca3af' }}>{i + 1}</td>
                                    <td style={{ padding: '12px 16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '14px', flexShrink: 0 }}>
                                                {u.first_name?.[0]?.toUpperCase() || '?'}
                                            </div>
                                            <span style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{u.first_name} {u.last_name}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>{u.email}</td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>{u.reg_number || '—'}</td>
                                    <td style={{ padding: '12px 16px' }}>
                                        <span style={{ backgroundColor: rc.bg, color: rc.color, padding: '3px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '600' }}>{u.role === 'LIBRARIAN' && !u.department_code ? 'ADMIN' : u.role}</span>
                                        {u.custom_title && (
                                            <span style={{ marginLeft: '6px', backgroundColor: '#ede9fe', color: '#6d28d9', padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: '600' }}>
                                                {u.custom_title}
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>{u.department_name || '—'}</td>
                                    <td style={{ padding: '12px 16px' }}>
                                        <span style={{ backgroundColor: u.is_active ? '#dcfce7' : '#fee2e2', color: u.is_active ? '#166534' : '#991b1b', padding: '3px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '600' }}>
                                            {u.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '12px 16px', position: 'relative' }}>
                                        <button
                                            onClick={e => { e.stopPropagation(); setOpenMenuId(openMenuId === u.id ? null : u.id); }}
                                            style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center', justifyContent: 'center' }}
                                        >
                                            <span style={{ display: 'block', width: '16px', height: '2px', backgroundColor: '#374151', borderRadius: '2px' }} />
                                            <span style={{ display: 'block', width: '16px', height: '2px', backgroundColor: '#374151', borderRadius: '2px' }} />
                                            <span style={{ display: 'block', width: '16px', height: '2px', backgroundColor: '#374151', borderRadius: '2px' }} />
                                        </button>

                                        {openMenuId === u.id && (
                                            <div style={{
                                                position: 'absolute', right: '12px', top: '48px',
                                                backgroundColor: 'white', borderRadius: '10px',
                                                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                                border: '1px solid #e5e7eb',
                                                zIndex: 100, minWidth: '160px', overflow: 'hidden',
                                            }}
                                            onClick={e => e.stopPropagation()}
                                            >
                                                <button onClick={() => { setViewingRecordsId(u.id); setOpenMenuId(null); }}
                                                    style={{ width: '100%', padding: '10px 16px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '13px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}
                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    View Records
                                                </button>
                                                <button onClick={() => { setEditingUser(u); setOpenMenuId(null); }}
                                                    style={{ width: '100%', padding: '10px 16px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '13px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}
                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    Edit User
                                                </button>
                                                <button onClick={() => { handleToggleActive(u.id); setOpenMenuId(null); }}
                                                    style={{ width: '100%', padding: '10px 16px', border: 'none', background: 'none', textAlign: 'left', cursor: 'pointer', fontSize: '13px', color: u.is_active ? '#991b1b' : '#166534', display: 'flex', alignItems: 'center', gap: '10px' }}
                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    {u.is_active ? 'Deactivate' : 'Activate'}
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filtered.length === 0 && (
                    <div style={{ padding: '48px', textAlign: 'center', color: '#9ca3af' }}>No users found.</div>
                )}
            </div>

            {/* Modals */}
            {showCreateModal && <CreateUserModal departments={departments} roles={roles.filter(r => !r.is_admin_level)} onClose={() => setShowCreateModal(false)} onCreated={loadData} />}
            {editingUser && <EditUserModal user={editingUser} departments={departments} roles={roles} onClose={() => setEditingUser(null)} onSaved={loadData} />}
            {viewingRecordsId && <UserRecordsModal userId={viewingRecordsId} onClose={() => setViewingRecordsId(null)} />}
        </div>
    );
};