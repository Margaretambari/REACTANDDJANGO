import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { roleService } from '../services/libraryService';
import { Navigate } from 'react-router-dom';
import { Shield, Plus, Trash2, Edit2, Save, Users } from 'lucide-react';
import { LoadingSpinner, AlertBox } from '../components/SharedComponents';

const PERMISSION_FIELDS = [
    { key: 'can_manage_books', label: 'Manage Books', description: 'Add, edit, delete books and copies' },
    { key: 'can_manage_users', label: 'Manage Users', description: 'Create, edit, deactivate users'},
    { key: 'can_manage_loans', label: 'Manage Loans', description: 'Process checkouts and returns' },
    { key: 'can_manage_fines', label: 'Manage Fines', description: 'View and process fines' },
    { key: 'can_view_reports', label: 'View Reports', description: 'Generate and download reports' },
    { key: 'can_manage_departments', label: 'Manage Departments', description: 'Create and delete departments' },
    { key: 'can_manage_settings', label: 'Manage Settings', description: 'Change fine rates and loan periods' },
    { key: 'is_admin_level', label: 'Admin Level', description: 'Full administrative access' },
    { key: 'can_borrow_books', label: 'Borrow Books', description: 'Can borrow and reserve books as a patron' },
];

const emptyRole = {
    name: '',
    code: '',
    can_manage_books: false,
    can_manage_users: false,
    can_manage_loans: false,
    can_manage_fines: false,
    can_view_reports: false,
    can_manage_departments: false,
    can_manage_settings: false,
    is_admin_level: false,
    can_borrow_books: false,
    max_books: 3,
    default_loan_days: 14,
};

// ── Create / Edit Modal ────────────────────────────────────────────
const RoleModal = ({ role, onClose, onSaved }) => {
    const isEditing = !!role;
    const [form, setForm] = useState(isEditing ? { ...role } : { ...emptyRole });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const toggle = (key) => setForm(f => ({ ...f, [key]: !f[key] }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            if (isEditing) {
                await roleService.update(role.id, form);
            } else {
                await roleService.create({ ...form, code: form.code.toUpperCase() });
            }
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
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}
            onClick={onClose}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '580px', maxHeight: '90vh', overflowY: 'auto' }}
                onClick={e => e.stopPropagation()}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>
                        {isEditing ? `Edit Role — ${role.name}` : 'Create New Role'}
                    </h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                </div>

                {error && <div style={{ backgroundColor: '#fee2e2', borderLeft: '4px solid #ef4444', padding: '10px 14px', borderRadius: '6px', color: '#991b1b', fontSize: '13px', marginBottom: '16px' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Basic Info */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Role Name *
                            </label>
                            <input type="text" required placeholder="e.g. Head of Department"
                                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                disabled={isEditing && role.is_system}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: isEditing && role.is_system ? '#f3f4f6' : 'white', color: isEditing && role.is_system ? '#6b7280' : '#0f172a' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Code * <span style={{ color: '#9ca3af', fontWeight: '400' }}>(e.g. HOD)</span>
                            </label>
                            <input type="text" required placeholder="e.g. HOD"
                                value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                                disabled={isEditing}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: isEditing ? '#f3f4f6' : 'white', fontFamily: 'monospace', color: isEditing && role.is_system ? '#6b7280' : '#0f172a'}} />
                            {isEditing && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#9ca3af' }}>Code cannot be changed after creation</p>}
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Max Books</label>
                            <input type="number" min="0" max="9999"
                                value={form.max_books} onChange={e => setForm(f => ({ ...f, max_books: parseInt(e.target.value) || 0 }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Default Loan Days</label>
                            <input type="number" min="1" max="365"
                                value={form.default_loan_days} onChange={e => setForm(f => ({ ...f, default_loan_days: parseInt(e.target.value) || 1 }))}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
                        </div>
                    </div>

                    {/* Permissions */}
                    <div style={{ marginBottom: '20px' }}>
                        <p style={{ margin: '0 0 12px', fontSize: '13px', fontWeight: '600', color: '#374151', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            Permissions
                        </p>
                        <div style={{ display: 'grid', gap: '8px' }}>
                            {PERMISSION_FIELDS.map(({ key, label, description, icon }) => (
                                <div key={key}
                                    onClick={() => toggle(key)}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                        padding: '12px 16px', borderRadius: '10px', cursor: 'pointer',
                                        border: `2px solid ${form[key] ? '#3b82f6' : '#e5e7eb'}`,
                                        backgroundColor: form[key] ? '#eff6ff' : 'white',
                                        transition: 'all 0.15s',
                                    }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <span style={{ fontSize: '20px' }}>{icon}</span>
                                        <div>
                                            <p style={{ margin: 0, fontSize: '13px', fontWeight: '600', color: form[key] ? '#1e40af' : '#0f172a' }}>{label}</p>
                                            <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>{description}</p>
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '44px', height: '24px', borderRadius: '12px',
                                        backgroundColor: form[key] ? '#3b82f6' : '#d1d5db',
                                        position: 'relative', transition: 'background-color 0.2s', flexShrink: 0,
                                    }}>
                                        <div style={{
                                            width: '18px', height: '18px', borderRadius: '50%', backgroundColor: 'white',
                                            position: 'absolute', top: '3px',
                                            left: form[key] ? '23px' : '3px',
                                            transition: 'left 0.2s',
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                        }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                        <button type="button" onClick={onClose}
                            style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151' }}>
                            Cancel
                        </button>
                        <button type="submit" disabled={saving}
                            style={{ padding: '9px 20px', backgroundColor: saving ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Save size={15} />
                            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Role'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ── Main Page ──────────────────────────────────────────────────────
export const RoleManagement = () => {
    const { user, isAuthenticated } = useAuth();
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    const isAdmin = user?.permissions?.is_admin_level ? 'ADMIN' : (user?.role || '');

    const loadRoles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await roleService.getAll();
            setRoles(res.data.results || res.data || []);
        } catch (err) {
            setError('Failed to load roles: ' + err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadRoles(); }, [loadRoles]);

    const handleDelete = async (role) => {
        if (role.is_system) {
            setError('System roles cannot be deleted.');
            return;
        }
        if (!window.confirm(`Delete role "${role.name}"? Users with this role will be affected.`)) return;
        setDeletingId(role.id);
        try {
            await roleService.delete(role.id);
            setSuccess(`Role "${role.name}" deleted.`);
            loadRoles();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete role.');
        } finally {
            setDeletingId(null);
        }
    };

    if (!isAuthenticated) return <Navigate to="/login" />;
    if (!isAdmin) return <Navigate to="/librarian/dashboard" />;
    if (loading) return <LoadingSpinner fullScreen />;

    return (
        <div>
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px', padding: '28px 32px', marginBottom: '28px',
                boxShadow: '0 4px 20px rgba(59,130,246,0.25)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px', color: '#111827' }}>
                        <Shield size={32} color="#3b82f6" /> Role Management
                    </h1>
                    <p style={{ margin: '4px 0 0', color: 'black', fontSize: '14px' }}>
                        Define roles and their permissions across the system
                    </p>
                </div>
                <button onClick={() => setShowCreateModal(true)}
                    style={{ padding: '10px 20px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Plus size={18} /> New Role
                </button>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} />}

            {/* Roles Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
                {roles.map(role => (
                    <div key={role.id} style={{
                        backgroundColor: 'white', borderRadius: '14px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        border: role.is_system ? '2px solid #e0e7ff' : '1px solid #e5e7eb',
                        overflow: 'hidden',
                    }}>
                        {/* Role header */}
                        <div style={{
                            padding: '16px 20px',
                            background: role.is_admin_level ? 'linear-gradient(135deg, #1e3a5f, #2563eb)' :
                                role.is_system ? 'linear-gradient(135deg, #1e3a5f, #0f172a)' : '#f8fafc',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                    <span style={{
                                        fontSize: '18px', fontWeight: '800',
                                        color: role.is_system ? 'white' : '#0f172a',
                                    }}>{role.name}</span>
                                    {role.is_system && (
                                        <span style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: '600' }}>
                                            SYSTEM
                                        </span>
                                    )}
                                </div>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    <code style={{
                                        fontSize: '11px', padding: '2px 8px', borderRadius: '4px',
                                        backgroundColor: role.is_system ? 'rgba(255,255,255,0.15)' : '#e5e7eb',
                                        color: role.is_system ? 'rgba(255,255,255,0.8)' : '#374151',
                                        fontWeight: '600',
                                    }}>{role.code}</code>
                                    <span style={{ fontSize: '11px', color: role.is_system ? 'rgba(255,255,255,0.6)' : '#9ca3af' }}>
                                        <Users size={11} style={{ display: 'inline', marginRight: '3px' }} />
                                        {role.user_count} user{role.user_count !== 1 ? 's' : ''}
                                    </span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button onClick={() => setEditingRole(role)}
                                    style={{ padding: '6px', backgroundColor: role.is_system ? 'rgba(255,255,255,0.15)' : '#e5e7eb', border: 'none', borderRadius: '6px', cursor: 'pointer', color: role.is_system ? 'white' : '#374151', display: 'flex', alignItems: 'center' }}>
                                    <Edit2 size={14} />
                                </button>
                                {!role.is_system && (
                                    <button onClick={() => handleDelete(role)} disabled={deletingId === role.id}
                                        style={{ padding: '6px', backgroundColor: '#fee2e2', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#991b1b', display: 'flex', alignItems: 'center' }}>
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Permissions grid */}
                        <div style={{ padding: '16px 20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px' }}>
                                {PERMISSION_FIELDS.map(({ key, label, icon }) => (
                                    <div key={key} style={{
                                        display: 'flex', alignItems: 'center', gap: '6px',
                                        padding: '5px 8px', borderRadius: '6px',
                                        backgroundColor: role[key] ? '#eff6ff' : '#f9fafb',
                                        opacity: role[key] ? 1 : 0.5,
                                    }}>
                                        <span style={{ fontSize: '13px' }}>{icon}</span>
                                        <span style={{ fontSize: '11px', fontWeight: role[key] ? '600' : '400', color: role[key] ? '#1e40af' : '#9ca3af' }}>
                                            {label}
                                        </span>
                                        <span style={{ marginLeft: 'auto', fontSize: '11px' }}>
                                            {role[key] ? '✓' : ''}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Limits */}
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <div style={{ flex: 1, backgroundColor: '#f8fafc', borderRadius: '8px', padding: '8px 12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{role.max_books}</div>
                                    <div style={{ fontSize: '10px', color: '#9ca3af', textTransform: 'uppercase' }}>Max Books</div>
                                </div>
                                <div style={{ flex: 1, backgroundColor: '#f8fafc', borderRadius: '8px', padding: '8px 12px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>{role.default_loan_days}d</div>
                                    <div style={{ fontSize: '10px', color: '#9ca3af', textTransform: 'uppercase' }}>Loan Period</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {roles.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>
                    <Shield size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0 }}>No roles found. Create one above.</p>
                </div>
            )}

            {/* Modals */}
            {showCreateModal && (
                <RoleModal onClose={() => setShowCreateModal(false)} onSaved={loadRoles} />
            )}
            {editingRole && (
                <RoleModal role={editingRole} onClose={() => setEditingRole(null)} onSaved={loadRoles} />
            )}
        </div>
    );
};