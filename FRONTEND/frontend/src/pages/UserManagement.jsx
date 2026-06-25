// src/pages/UserManagement.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { userManagementService, departmentService } from '../services/libraryService';
import { Navigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, AlertTriangle, Crown } from 'lucide-react';
import { LoadingSpinner, AlertBox, StatsCard } from '../components/SharedComponents';
import { Card } from '../components/FormComponents';

export const UserManagement = () => {
    const { user, isAuthenticated } = useAuth();
    const [allUsers, setAllUsers] = useState([]);
    const [librarians, setLibrarians] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedDepartment, setSelectedDepartment] = useState('');
    const [assigning, setAssigning] = useState(false);

    const isHeadLibrarian = user?.role === 'LIBRARIAN' && !user?.department;

    useEffect(() => {
        if (isHeadLibrarian) {
            loadData();
        }
    }, [isHeadLibrarian]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [usersRes, librariansRes, deptsRes] = await Promise.all([
                userManagementService.getAllUsers(),
                userManagementService.getLibrarians(),
                departmentService.getAll()
            ]);
            setAllUsers(usersRes.data || []);
            setLibrarians(librariansRes.data || []);
            setDepartments(deptsRes.data || []);
        } catch (err) {
            setError('Failed to load user data: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAssignLibrarian = async () => {
        if (!selectedUser || !selectedDepartment) {
            setError('Please select a user and department');
            return;
        }

        setAssigning(true);
        try {
            await userManagementService.assignLibrarian(
                selectedUser.id,
                selectedDepartment
            );
            setSuccess(` ${selectedUser.email} assigned as Librarian for ${selectedDepartment}`);
            setSelectedUser(null);
            setSelectedDepartment('');
            loadData(); // Refresh
            setTimeout(() => setSuccess(null), 5000);
        } catch (err) {
            setError('Failed to assign librarian: ' + (err.response?.data?.error || err.message));
        } finally {
            setAssigning(false);
        }
    };

    const nonLibrarians = allUsers.filter(u => 
        !librarians.some(l => l.id === u.id)
    );

    if (!isAuthenticated) return <Navigate to="/login" />;
    if (!isHeadLibrarian) return <Navigate to="/" />;

    if (loading) return <LoadingSpinner fullScreen />;

    return (
        <div>
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '28px 32px',
                marginBottom: '28px',
                color: 'white',
                boxShadow: '0 4px 20px rgba(240, 147, 251, 0.25)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
            }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Crown size={32} /> User Management
                    </h1>
                    <p style={{ margin: '4px 0 0', opacity: 0.9 }}>
                        ADMIN Control Panel - Manage librarians and departments
                    </p>
                </div>
                <div style={{
                    background: 'rgba(255,255,255,0.2)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '14px',
                }}>
                     {user?.email}
                </div>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} onClose={() => setSuccess(null)} />}

            {/* Stats */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '16px', 
                marginBottom: '28px' 
            }}>
                <StatsCard 
                    title="Total Users" 
                    value={allUsers.length} 
                    icon={<Users size={28} color="black" />}
                />
                <StatsCard 
                    title="Librarians" 
                    value={librarians.length} 
                    icon={<UserCheck size={28} color="black" />}
                />
                <StatsCard 
                    title="Available to Assign" 
                    value={nonLibrarians.length} 
                    icon={<UserPlus size={28} color="black" />}
                />
                <StatsCard 
                    title="Departments" 
                    value={departments.length} 
                    icon={<AlertTriangle size={28} color="black" />}
                />
            </div>

            {/* Assign Librarian Section */}
            <Card title=" Assign New Librarian" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '16px', alignItems: 'end' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Select User
                        </label>
                        <select
                            value={selectedUser?.id || ''}
                            onChange={(e) => {
                                const userId = parseInt(e.target.value);
                                const user = allUsers.find(u => u.id === userId);
                                setSelectedUser(user || null);
                            }}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                fontSize: '14px',
                                color: '#111827',
                                backgroundColor: 'white',
                            }}
                        >
                            <option value="">Choose a user...</option>
                            {nonLibrarians.map(u => (
                                <option key={u.id} value={u.id} style={{ color: '#111827' }}>
                                    {u.email} - {u.role || 'No role'}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Department
                        </label>
                        <select
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '10px 12px',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                fontSize: '14px',
                                backgroundColor: 'white',
                                color: '#111827',
                            }}
                        >
                            <option value="" style={{ color: '#6b7280' }}>Select department...</option>
                            {departments.map((d) => {
                                return (
                                    <option key={d.id} value={d.code} style={{ color: '#111827' }}>
                                        {d.name} ({d.code})
                                    </option>
                                );
                            })}
                        </select>
                    </div>

                    <button
                        onClick={handleAssignLibrarian}
                        disabled={!selectedUser || !selectedDepartment || assigning}
                        style={{
                            padding: '10px 24px',
                            backgroundColor: assigning ? '#9ca3af' : '#10b981',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: '600',
                            cursor: assigning ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            transition: 'background-color 0.2s ease',
                            whiteSpace: 'nowrap',
                        }}
                        onMouseEnter={(e) => {
                            if (!assigning) e.currentTarget.style.backgroundColor = '#059669';
                        }}
                        onMouseLeave={(e) => {
                            if (!assigning) e.currentTarget.style.backgroundColor = '#10b981';
                        }}
                    >
                        {assigning ? 'Assigning...' : 'Assign as Librarian'}
                    </button>
                </div>
                {selectedUser && (
                    <p style={{ margin: '12px 0 0', fontSize: '13px', color: '#6b7280' }}>
                        Assigning: <strong>{selectedUser.email}</strong> 
                        {selectedUser.reg_number && ` (${selectedUser.reg_number})`}
                    </p>
                )}
            </Card>

            {/* Current Librarians List */}
            <Card title=" Current Librarians by Department">
                {librarians.length > 0 ? (
                    <div style={{ display: 'grid', gap: '12px' }}>
                        {departments.map(dept => {
                            const deptLibrarians = librarians.filter(l => 
                                l.department_code === dept.code
                            );
                            return (
                                <div key={dept.id} style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    backgroundColor: '#fafafa',
                                }}>
                                    <div style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: '8px',
                                    }}>
                                        <h3 style={{ margin: 0, fontSize: '16px' }}>
                                             {dept.name} ({dept.code})
                                        </h3>
                                        <span style={{
                                            backgroundColor: '#dbeafe',
                                            color: '#1e40af',
                                            padding: '2px 10px',
                                            borderRadius: '12px',
                                            fontSize: '12px',
                                            fontWeight: '600',
                                        }}>
                                            {deptLibrarians.length} librarian(s)
                                        </span>
                                    </div>
                                    {deptLibrarians.length > 0 ? (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {deptLibrarians.map(lib => (
                                                <span key={lib.id} style={{
                                                    backgroundColor: 'white',
                                                    padding: '4px 12px',
                                                    borderRadius: '4px',
                                                    border: '1px solid #e5e7eb',
                                                    fontSize: '13px',
                                                }}>
                                                    {lib.email}
                                                </span>
                                            ))}
                                        </div>
                                    ) : (
                                        <p style={{ margin: 0, color: '#9ca3af', fontSize: '13px' }}>
                                            No librarian assigned yet
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                        {/* Head Librarian */}
                        <div style={{
                            border: '2px solid #f59e0b',
                            borderRadius: '8px',
                            padding: '16px',
                            backgroundColor: 'white',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Crown size={20} color="#f59e0b" />
                                <h3 style={{ margin: 0, fontSize: '16px' }}>
                                    ADMIN
                                </h3>
                            </div>
                            <p style={{ margin: '4px 0 0', color: '#92400e', fontSize: '13px' }}>
                                {user?.email} (michael12)
                            </p>
                        </div>
                    </div>
                ) : (
                    <p style={{ color: '#6b7280' }}>No librarians found</p>
                )}
            </Card>
        </div>
    );
};