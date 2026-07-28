import { useState, useEffect, useCallback } from 'react';
import apiClient from '../../services/apiClient';
import { StatsCard, LoadingSpinner, AlertBox } from '../../components/SharedComponents';
import { Card } from '../../components/FormComponents';
import { bookService, bookCopyService, loanService, fineService, reservationService, activityLogService, fineConfigService, departmentService, roleTitleService} from '../../services/libraryService';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {BookOpen, BookCheck, BookMarked, AlertTriangle,
    Clock, Banknote, Users, ClipboardList, Package
} from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

const ReportModal = ({ title, subtitle, columns, rows, onClose }) => {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-KE');

    const handlePrint = () => {
        const content = document.getElementById('print-report').innerHTML;
        const printWindow = window.open('', '_blank', 'width=900,height=700');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>LibraryHub Report</title>
                <style>
                    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
                    body { padding: 32px; background: white; color: #374151; }
                    table { width: 100%; border-collapse: collapse; font-size: 12px; }
                    thead tr { background-color: #1a3a6b !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    thead th { padding: 10px 12px; text-align: left; color: white !important; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
                    tbody tr:nth-child(even) { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    tbody td { padding: 9px 12px; border-bottom: 1px solid #e5e7eb; }
                    h1 { font-size: 22px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
                    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; border-bottom: 3px solid #1a3a6b; padding-bottom: 16px; }
                    .brand { font-size: 20px; font-weight: 800; color: #1a3a6b; margin-bottom: 6px; }
                    .meta { text-align: right; font-size: 12px; color: #9ca3af; }
                    .badge { background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 8px 16px; margin-bottom: 20px; display: inline-block; font-size: 13px; color: #1e40af; font-weight: 600; }
                    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; font-size: 11px; color: #9ca3af; }
                    @media print {
                        body { padding: 16px; }
                        thead tr { background-color: #1a3a6b !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                        tbody tr:nth-child(even) { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    }
                </style>
            </head>
            <body>${content}</body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    return (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }} className="no-print">
            <div style={{ backgroundColor: 'white', borderRadius: '16px', width: '90vw', maxWidth: '900px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
                {/* Modal header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="no-print">
                    <h2 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>Report Preview</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={handlePrint}
                            style={{ padding: '8px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            🖨 Print / Save as PDF
                        </button>
                        <button onClick={onClose}
                            style={{ padding: '8px 16px', border: '1px solid #d1d5db', borderRadius: '8px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151' }}>
                            Close
                        </button>
                    </div>
                </div>

                {/* Printable content */}
                <div id="print-report" style={{ padding: '32px', overflowY: 'auto', flex: 1 }}>
                    {/* Report header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', borderBottom: '3px solid #1a3a6b', paddingBottom: '16px' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                                <div style={{ width: '32px', height: '32px', backgroundColor: '#1a3a6b', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <span style={{ color: 'white', fontSize: '16px' }}></span>
                                </div>
                                <span style={{ fontSize: '20px', fontWeight: '800', color: '#1a3a6b' }}>LibraryHub</span>
                            </div>
                            <h1 style={{ margin: '0 0 4px', fontSize: '22px', fontWeight: '700', color: '#0f172a' }}>{title}</h1>
                            {subtitle && <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{subtitle}</p>}
                        </div>
                        <div style={{ textAlign: 'right', fontSize: '12px', color: '#9ca3af' }}>
                            <p style={{ margin: '0 0 2px', fontWeight: '600', color: '#374151' }}>Generated on</p>
                            <p style={{ margin: '0 0 2px' }}>{dateStr}</p>
                            <p style={{ margin: 0 }}>{timeStr}</p>
                        </div>
                    </div>

                    {/* Summary badge */}
                    <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '10px 16px', marginBottom: '20px', display: 'inline-block' }}>
                        <span style={{ fontSize: '13px', color: '#1e40af', fontWeight: '600' }}>
                            Total records: {rows.length}
                        </span>
                    </div>

                    {/* Table */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#1a3a6b' }}>
                                <th style={{ padding: '10px 12px', textAlign: 'left', color: 'white', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                                {columns.map(col => (
                                    <th key={col.key} style={{ padding: '10px 12px', textAlign: 'left', color: 'white', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        {col.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr key={i} style={{ backgroundColor: i % 2 === 0 ? 'white' : '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
                                    <td style={{ padding: '9px 12px', color: '#9ca3af', fontSize: '11px' }}>{i + 1}</td>
                                    {columns.map(col => (
                                        <td key={col.key} style={{ padding: '9px 12px', color: '#374151' }}>
                                            {col.render ? col.render(row) : (row[col.key] ?? '—')}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Footer */}
                    <div style={{ marginTop: '32px', paddingTop: '16px', borderTop: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#9ca3af' }}>
                        <span>LibraryHub — Confidential Report</span>
                        <span>{dateStr}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
const BLUE_SHADES = ['#0c2d52', '#15487e', '#1e63aa', '#4a90d9', '#8ec0ec', '#c5e0f7'];

function buildAvailabilityBreakdown(allBooks, reservations, departments) {
    const isbnToDept = {};
    allBooks.forEach(b => { isbnToDept[b.isbn] = b.department; });

    const deptMap = {};
    departments.forEach(d => {
        deptMap[d.code] = { name: d.name, total: 0, available: 0, borrowed: 0, reserved: 0 };
    });
    deptMap['__none__'] = { name: 'No Department', total: 0, available: 0, borrowed: 0, reserved: 0 };

    allBooks.forEach(b => {
        const key = deptMap[b.department] ? b.department : '__none__';
        deptMap[key].total += (b.total_copies || 0);
        deptMap[key].available += (b.available_copies || 0);
        deptMap[key].borrowed += Math.max((b.total_copies || 0) - (b.available_copies || 0), 0);
    });

    reservations
        .filter(r => r.status === 'PENDING')
        .forEach(r => {
            const dept = isbnToDept[r.book];
            const key = deptMap[dept] ? dept : '__none__';
            deptMap[key].reserved += 1;
        });

    return Object.values(deptMap).filter(d => d.total > 0 || d.reserved > 0);
}

function buildDeptChartData(allBooks, departments) {
    const counts = {};
    departments.forEach(d => { counts[d.code] = { name: d.name, count: 0 }; });
    let noDept = 0;

    allBooks.forEach(b => {
        const code = b.department;
        if (code && counts[code]) {
            counts[code].count += (b.total_copies || 0);
        } else {
            noDept += (b.total_copies || 0);
        }
    });

    const entries = Object.values(counts).filter(c => c.count > 0);
    if (noDept > 0) entries.push({ name: 'Others', count: noDept });

    return {
        labels: entries.map(e => e.name),
        data: entries.map(e => e.count),
    };
}
export const LibrarianDashboard = () => {
    const { user, isAuthenticated } = useAuth();
    const [stats, setStats] = useState({
        totalBooks: 0,
        availableBooks: 0,
        activeLoans: 0,
        overdueLoans: 0,
        pendingReservations: 0,
        outstandingFines: 0,
    });
    const [recentLoans, setRecentLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [allBooks, setAllBooks] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [activeOverview, setActiveOverview] = useState(null);
    const navigate = useNavigate();
    const [reservations, setReservations] = useState([]);

    const loadDashboardData = useCallback(async () => {
        // Verify librarian role
        const hasAnyLibrarianPerm = user?.permissions?.can_manage_books || 
            user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
            user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
            user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
            user?.permissions?.can_manage_departments;
        if (!hasAnyLibrarianPerm) {
            setError('Access denied');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            
            const results = await Promise.allSettled([
                bookService.getAllBooks({ page_size: 1 }), 
                bookService.getAllBooks({ page_size: 1000 }),
                loanService.getAllLoans({ page_size: 100 }),
                fineService.getOutstandingFines(),
                reservationService.getAllReservations({ page_size: 100 }),
                departmentService.getAll(),
            ]);

            const [booksResult, allBooksResult, loansResult, finesResult, reservationsResult, deptResult] = results;

            
            let totalBooks = 0;
            let availableBooks = 0;
            if (booksResult.status === 'fulfilled') {
                totalBooks = booksResult.value.data.count || booksResult.value.data.length || 0;
            }
            if (allBooksResult.status === 'fulfilled') {
                const bookList = allBooksResult.value.data.results || allBooksResult.value.data || [];
                availableBooks = bookList.reduce((sum, b) => sum + (b.available_copies || 0), 0);
                setAllBooks(bookList);
            }
            if (deptResult.status === 'fulfilled') {
                setDepartments(deptResult.value.data.results || deptResult.value.data || []);
            }

            // Handle loans data
            let activeLoans = 0;
            let overdueLoans = 0;
            let recentLoansData = [];
            if (loansResult.status === 'fulfilled') {
                const loans = loansResult.value.data.results || loansResult.value.data || [];
                activeLoans = loans.filter((l) => l.status === 'ACTIVE').length;
                overdueLoans = loans.filter((l) => l.is_overdue).length;
                recentLoansData = loans.slice(0, 5);
            }

            // Handle fines data
            let totalFines = 0;
            if (finesResult.status === 'fulfilled') {
                const fines = finesResult.value.data.results || finesResult.value.data || [];
                totalFines = fines.reduce((sum, f) => sum + parseFloat(f.amount), 0);
            }

            // Handle reservations data
            let pendingReservations = 0;
            if (reservationsResult.status === 'fulfilled') {
                const reservationsList = reservationsResult.value.data.results || reservationsResult.value.data || [];
                pendingReservations = reservationsList.filter((r) => r.status === 'PENDING').length;
                setReservations(reservationsList);
            }

            setStats({
                totalBooks,
                availableBooks,
                activeLoans,
                overdueLoans,
                pendingReservations,
                outstandingFines: totalFines,
            });

            setRecentLoans(recentLoansData);

            
            const failedApis = results.filter(r => r.status === 'rejected');
            if (failedApis.length > 0) {
                console.warn(`${failedApis.length} API(s) failed to load`);
                setError('Some data could not be loaded. Please refresh the page.');
            }
        } catch (err) {
            setError('Failed to load dashboard data: ' + (err.message || 'Unknown error'));
            console.error('Dashboard loading error:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        const fetchData = async () => {
            await loadDashboardData();
        };
        fetchData();
    }, [loadDashboardData]);

    // Role check
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    const hasAnyLibrarianPerm = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!hasAnyLibrarianPerm) return <Navigate to="/" replace />;

    if (loading) return <LoadingSpinner fullScreen />;

    return (
            <div>
                 <div style={{
                    background: 'linear-gradient(135deg, #3b82f6 100%)',
                    borderRadius: '16px',
                    padding: '28px 32px',
                    marginBottom: '28px',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(102, 126, 234, 0.25)',
                }}>
                <h1 style={{ margin: '0 0 4px 0', fontSize: '28px', fontWeight: 'bold', color: 'white' }}>
                    Dashboard - Welcome, {user?.username || 'Librarian'}

                </h1>
                {user?.department_name && (
                    <p style={{ margin: '6px 0 0 0', opacity: 0.8, fontSize: '14px' }}>
                        Managing: {user.department_name} Department
                    </p>
                )}
            </div>

                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>

                    {user?.permissions?.can_manage_books && (
                        <div onClick={() => navigate('/librarian/inventory')} style={{ cursor: 'pointer' }}>
                            <StatsCard title="Total Books" value={stats.totalBooks.toLocaleString()} icon={<BookOpen size={28} color="#1a73e8" />} />
                        </div>
                    )}
                    {user?.permissions?.can_manage_books && (
                        <div onClick={() => setActiveOverview('availability')} style={{ cursor: 'pointer' }}>
                            <StatsCard title="Available" value={stats.availableBooks.toLocaleString()} icon={<BookCheck size={28} color="#1a73e8" />} />
                        </div>
                    )}
                    {user?.permissions?.can_manage_loans && (
                        <div onClick={() => navigate('/librarian/loans')} style={{ cursor: 'pointer' }}>
                            <StatsCard title="Active Loans" value={stats.activeLoans.toLocaleString()} icon={<BookMarked size={28} color="#1a73e8" />} />
                        </div>
                    )}
                    {user?.permissions?.can_manage_loans && (
                        <div onClick={() => navigate('/librarian/patrons?filter=overdue')} style={{ cursor: 'pointer' }}>
                            <StatsCard title="Overdue" value={stats.overdueLoans.toLocaleString()} icon={<AlertTriangle size={28} color="#1a73e8" />} />
                        </div>
                    )}
                    {user?.permissions?.can_manage_loans && (
                        <div onClick={() => navigate('/librarian/reservations')} style={{ cursor: 'pointer' }}>
                            <StatsCard title="Reservations" value={stats.pendingReservations.toLocaleString()} icon={<Clock size={28} color="#1a73e8" />} />
                        </div>
                    )}
                    {user?.permissions?.can_manage_fines && (
                        <div onClick={() => navigate('/librarian/fines')} style={{ cursor: 'pointer' }}>
                            <StatsCard
                                title="Outstanding Fines"
                                value={`KES ${stats.outstandingFines.toFixed(2)}`}
                                icon={<Banknote size={28} color="#1a73e8" />} 
                            />
                        </div>
                    )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                    <div onClick={() => setActiveOverview('inventory')} style={{
                        background: 'white', borderRadius: '16px', padding: '20px 24px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.06)', border: '2px solid transparent',
                        cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '14px',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                        <div style={{ backgroundColor: '#eff6ff', padding: '12px', borderRadius: '12px' }}>
                            <Package size={26} color="#3b82f6" />
                        </div>
                        <div>
                            <p style={{ margin: '0 0 2px', fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Inventory Overview</p>
                            <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>{allBooks.length} titles in catalog</p>
                        </div>
                    </div>

                    <div onClick={() => setActiveOverview('departments')} style={{
                        background: 'white', borderRadius: '16px', padding: '20px 24px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.06)', border: '2px solid transparent',
                        cursor: 'pointer', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '14px',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                        <div style={{ backgroundColor: '#eff6ff', padding: '12px', borderRadius: '12px' }}>
                            <Users size={26} color="#3b82f6" />
                        </div>
                        <div>
                            <p style={{ margin: '0 0 2px', fontSize: '15px', fontWeight: '700', color: '#0f172a' }}>Departments</p>
                            <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>{departments.length} departments</p>
                        </div>
                    </div>
                </div>
                {/* Department breakdown chart */}
                {allBooks.length > 0 && (() => {
                    const chartData = buildDeptChartData(allBooks, departments);
                    const total = chartData.data.reduce((s, v) => s + v, 0);
                    return (
                        <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px 28px', marginBottom: '40px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '700', color: '#0f172a' }}>Books by Department</h3>
                                <span style={{ fontSize: '13px', color: '#9ca3af' }}>{total} total copies</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '32px', flexWrap: 'wrap' }}>
                                <div style={{ position: 'relative', width: '220px', height: '220px', flexShrink: 0 }}>
                                    <Doughnut
                                        data={{
                                            labels: chartData.labels,
                                            datasets: [{
                                                data: chartData.data,
                                                backgroundColor: chartData.labels.map((_, i) => BLUE_SHADES[i % BLUE_SHADES.length]),
                                                borderWidth: 2,
                                                borderColor: '#ffffff',
                                            }],
                                        }}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            cutout: '68%',
                                            plugins: { legend: { display: false } },
                                        }}
                                    />
                                    <div style={{
                                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                                        textAlign: 'center', pointerEvents: 'none',
                                    }}>
                                        <p style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#0f172a' }}>{total}</p>
                                        <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af', fontWeight: '600' }}>Total copies</p>
                                    </div>
                                </div>

                                <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {chartData.labels.map((label, i) => {
                                        const value = chartData.data[i];
                                        const pct = total > 0 ? Math.round((value / total) * 100) : 0;
                                        return (
                                            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <span style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: BLUE_SHADES[i % BLUE_SHADES.length], flexShrink: 0 }} />
                                                <span style={{ flex: 1, fontSize: '13px', color: '#374151', fontWeight: '500' }}>{label}</span>
                                                <span style={{ fontSize: '13px', color: '#0f172a', fontWeight: '700' }}>{value}</span>
                                                <span style={{ fontSize: '12px', color: '#9ca3af', minWidth: '36px', textAlign: 'right' }}>{pct}%</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    );
                })()}
                <Card title="Recent Activity" style={{ borderRadius: '12px', borderLeft: '4px solid #667eea' }}>
                    {recentLoans.length > 0 ? (
                        <div style={{ fontSize: '14px' }}>
                            {recentLoans.map((loan, idx) => {
                                const blueShades = [
                                    { border: '#1a73e8', bg: '#f0f7ff' },     // Deep blue
                                    { border: '#4285f4', bg: '#f5f9ff' },     // Medium blue
                                    { border: '#669df6', bg: '#f8fbff' },     // Light blue
                                    { border: '#8ab4f8', bg: '#fafcff' },     // Lighter blue
                                    { border: '#adcbfa', bg: '#fcfeff' },     // Very light blue
                                ];
                                
                                const colorScheme = blueShades[idx % blueShades.length];
                                
                                return (
                                    <div
                                        key={loan.id || idx}
                                        style={{
                                            padding: '12px 16px',
                                            borderBottom: idx < recentLoans.length - 1 ? '1px solid #f0f0f0' : 'none',
                                            paddingLeft: '8px',
                                            borderLeft: `4px solid ${colorScheme.border}`,
                                            backgroundColor: colorScheme.bg,
                                            borderRadius: '0 4px 4px 0',
                                            transition: 'all 0.2s ease',
                                            marginBottom: idx < recentLoans.length - 1 ? '4px' : '0',
                                        }}
                                        onMouseEnter={(e) => {
                                        
                                            e.currentTarget.style.backgroundColor = '#e8f0fe';
                                            e.currentTarget.style.transform = 'translateX(4px)';
                                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                                        }}
                                        onMouseLeave={(e) => {
                                            
                                            e.currentTarget.style.backgroundColor = colorScheme.bg;
                                            e.currentTarget.style.transform = 'translateX(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{
                                                display: 'inline-block',
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                backgroundColor: colorScheme.border,
                                                flexShrink: 0
                                            }} />
                                        <p style={{ margin: 0, fontWeight: '500', color: '#1a1a2e', flex: 1}}>
                                            {loan.patron_email || loan.patron?.email} - {loan.book_title || loan.book?.title}
                                        </p>
                                    </div>
                                        <p style={{ margin: '4px 0 0 20px', color: '#6b7280', fontSize: '12px' }}>
                                            Due: {new Date(loan.due_date).toLocaleDateString()}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No recent activity</p>
                    )}
                </Card>
            {activeOverview === 'inventory' && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveOverview(null)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '600px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Inventory Overview</h2>
                            <button onClick={() => setActiveOverview(null)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                            <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#3b82f6' }}>{allBooks.length}</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>Titles</p>
                            </div>
                            <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#10b981' }}>{allBooks.reduce((s, b) => s + (b.available_copies || 0), 0)}</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>Available copies</p>
                            </div>
                            <div style={{ backgroundColor: '#f8fafc', borderRadius: '10px', padding: '14px', textAlign: 'center' }}>
                                <p style={{ margin: 0, fontSize: '24px', fontWeight: '700', color: '#8b5cf6' }}>{allBooks.reduce((s, b) => s + (b.total_copies || 0), 0)}</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>Total copies</p>
                            </div>
                        </div>
                        <div style={{ border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                            {allBooks.map((b, i) => (
                                <div key={b.isbn} style={{ padding: '10px 16px', borderBottom: i < allBooks.length - 1 ? '1px solid #f3f4f6' : 'none', display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '13px', color: '#0f172a' }}>{b.title}</span>
                                    <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>{b.available_copies} available</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeOverview === 'departments' && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveOverview(null)}>
                    <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '480px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Departments</h2>
                            <button onClick={() => setActiveOverview(null)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                        </div>
                        <div style={{ border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                            {departments.map((d, i) => (
                                <div key={d.code} style={{ padding: '12px 16px', borderBottom: i < departments.length - 1 ? '1px solid #f3f4f6' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>{d.name}</span>
                                    <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '3px 10px', borderRadius: '10px', fontSize: '12px', fontWeight: '700' }}>{d.code}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
            {activeOverview === 'availability' && (() => {
                const breakdown = buildAvailabilityBreakdown(allBooks, reservations, departments);
                return (
                    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setActiveOverview(null)}>
                        <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px', width: '640px', maxHeight: '85vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Availability by Department</h2>
                                <button onClick={() => setActiveOverview(null)} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer', color: '#6b7280' }}>✕</button>
                            </div>
                            <div style={{ border: '1px solid #e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#f8fafc' }}>
                                            <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: '12px', color: '#475569' }}>Department</th>
                                            <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', color: '#10b981' }}>Available</th>
                                            <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', color: '#ef4444' }}>Borrowed</th>
                                            <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', color: '#f59e0b' }}>Reserved</th>
                                            <th style={{ padding: '10px 14px', textAlign: 'center', fontSize: '12px', color: '#374151' }}>Total</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {breakdown.map((d, i) => (
                                            <tr key={d.name} style={{ borderTop: i > 0 ? '1px solid #f1f5f9' : 'none' }}>
                                                <td style={{ padding: '10px 14px', fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>{d.name}</td>
                                                <td style={{ padding: '10px 14px', textAlign: 'center', fontSize: '13px', color: '#10b981', fontWeight: '600' }}>{d.available}</td>
                                                <td style={{ padding: '10px 14px', textAlign: 'center', fontSize: '13px', color: '#ef4444' }}>{d.borrowed}</td>
                                                <td style={{ padding: '10px 14px', textAlign: 'center', fontSize: '13px', color: '#f59e0b' }}>{d.reserved}</td>
                                                <td style={{ padding: '10px 14px', textAlign: 'center', fontSize: '13px', color: '#374151' }}>{d.total}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            })()}
            </div>
    );
};

export const LibrarianInventory = () => {
    const { user, isAuthenticated } = useAuth();
    const [showReport, setShowReport] = useState(false);
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        isbn: '', title: '', author: '', subject_category: '',
        publisher: '', publication_date: '', genre: '', description: '',department: '',
        cover_image: null
    });
    const [formError, setFormError] = useState(null);
    const [formSuccess, setFormSuccess] = useState(null);
    const [addingCopyForIsbn, setAddingCopyForIsbn] = useState(null);
    const [copySuccess, setCopySuccess] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [editingBook, setEditingBook] = useState(null);
    const [editFormData, setEditFormData] = useState(null);
    const [editError, setEditError] = useState(null);
    const [editSaving, setEditSaving] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);

    const loadBooks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                page: currentPage,
                page_size: 20,
                ...(searchTerm && { search: searchTerm })
            };
            const response = await bookService.getAllBooks(params);
            const data = response.data;
            setBooks(data.results || data || []);
            setTotalPages(Math.ceil((data.count || (data.results?.length || 0)) / 20));
        } catch (err) {
            setError('Failed to load inventory: ' + (err.message || 'Unknown error'));
            console.error('Inventory loading error:', err);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, currentPage]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadBooks();
        }, 500);
        
        return () => clearTimeout(timer);
    }, [searchTerm, currentPage, loadBooks]);

    useEffect(() => {
        departmentService.getAll().then(res => {
            setDepartments(res.data.results || res.data || []);
        }).catch(() => {});
    }, []);
    // Role check
    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }
    const handleAddBook = async (e) => {
        e.preventDefault();
        setFormError(null);
        try {
            const payload = new FormData();
            Object.entries(formData).forEach(([key, val]) => {
            if (val !== null && val !== '') payload.append(key, val);
        });
            await bookService.createBook(payload);
            setFormSuccess(`"${formData.title}" added successfully.`);
            setFormData({ isbn: '', title: '', author: '', subject_category: '',
            publisher: '', publication_date: '', genre: '', description: '', cover_image: null });
            setIsFormOpen(false);
            loadBooks(); // refresh the table
            setTimeout(() => setFormSuccess(null), 3000);
        } catch (err) {
            setFormError(err.response?.data ? JSON.stringify(err.response.data) : err.message);
        }
    };
    const handleAddCopy = async (isbn) => {
    setAddingCopyForIsbn(isbn);
    try {
        const book = books.find(b => b.isbn === isbn);
        const nextCopyNumber = (book?.total_copies || 0) + 1;

        await bookCopyService.createCopy({ 
            book_isbn: isbn, status: 'AVAILABLE',
            copy_number: nextCopyNumber,
            acquisition_date: new Date().toISOString().split('T')[0],
            shelf_location: 'Main Library - Shelf A1',
        });
        setCopySuccess(`Copy #${nextCopyNumber} added successfully.`);
        loadBooks();
        setTimeout(() => setCopySuccess(null), 3000);
    } catch (err) {
        setError(err.response?.data ? JSON.stringify(err.response.data) : err.message);
    } finally {
        setAddingCopyForIsbn(null);
    }
    };

    const openEditForm = (book) => {
        setEditingBook(book.isbn);
        setEditFormData({
            title: book.title || '',
            author: book.author || '',
            subject_category: book.subject_category || '',
            publisher: book.publisher || '',
            publication_date: book.publication_date || '',
            genre: book.genre || '',
            description: book.description || '',
            department: book.department || '',
            cover_image: null,
        });
        setEditError(null);
    };

    const handleUpdateBook = async (e) => {
        e.preventDefault();
        setEditSaving(true);
        setEditError(null);
        try {
            const payload = new FormData();
            Object.entries(editFormData).forEach(([key, val]) => {
                if (val !== null && val !== '') payload.append(key, val);
            });
            await bookService.updateBook(editingBook, payload);
            setFormSuccess('Book updated successfully.');
            setEditingBook(null);
            setEditFormData(null);
            loadBooks();
            setTimeout(() => setFormSuccess(null), 3000);
        } catch (err) {
            setEditError(err.response?.data ? JSON.stringify(err.response.data) : err.message);
        } finally {
            setEditSaving(false);
        }
    };

    return (
     <div>  
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Inventory Management</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setShowReport(true)}
                style={{ padding: '10px 18px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Generate Report
            </button>
            <button
                onClick={() => setIsFormOpen(o => !o)}
            style={{
                padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white',
                border: 'none', borderRadius: '8px', fontSize: '15px',
                fontWeight: '600', cursor: 'pointer'
            }}
    >
            {isFormOpen ? '✕ Cancel' : '+ Add Book'}
        </button>
        </div>
    </div>

    {formSuccess && <AlertBox type="success" message={formSuccess} />}
    {copySuccess && <AlertBox type="success" message={copySuccess} />}

    {isFormOpen && (
     <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
    <div style={{
        backgroundColor: 'white', borderRadius: '12px', padding: '24px',
        width: '600px', maxHeight: '90vh', overflowY: 'auto',
    }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600', color: '#111827' }}>New Book</h2>
        {formError && <AlertBox type="error" message={formError} onClose={() => setFormError(null)} />}
        <form onSubmit={handleAddBook}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[
                    { label: 'ISBN *', key: 'isbn', type: 'text', placeholder: '978-3-16-148410-0' },
                    { label: 'Title *', key: 'title', type: 'text', placeholder: 'Book title' },
                    { label: 'Author *', key: 'author', type: 'text', placeholder: 'Author name' },
                    { label: 'Publisher *', key: 'publisher', type: 'text', placeholder: 'Publisher name' },
                    { label: 'Subject Category *', key: 'subject_category', type: 'text', placeholder: 'e.g. Computer Science' },
                    { label: 'Publication Date *', key: 'publication_date', type: 'date', placeholder: '' },
                ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            {label}
                        </label>
                        <input
                            type={type}
                            required
                            placeholder={placeholder}
                            value={formData[key]}
                            onChange={e => setFormData(d => ({ ...d, [key]: e.target.value }))}
                            style={{
                                width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white',
                                color: '#111827',  colorScheme: 'light', boxShadow: '0 0 0 1px #d1d5db',
                            }}
                        />
                    </div>
                ))}
                {!user?.department && (
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Department
                        </label>
                        <select
                            value={formData.department}
                            onChange={e => setFormData(d => ({ ...d, department: e.target.value }))}
                            style={{
                                width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box'
                            }}
                        >
                            <option value="">No specific department</option>
                            {departments.map(dept => (
                                <option key={dept.code} value={dept.code}>{dept.name} ({dept.code})</option>
                            ))}
                        </select>
                    </div>
                )}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                        Genre *
                    </label>
                    <select
                        required
                        value={formData.genre}
                        onChange={e => setFormData(d => ({ ...d, genre: e.target.value }))}
                        style={{
                            width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                            borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box'
                        }}
                    >
                        <option value="">Select genre</option>
                        {['FICTION','NON_FICTION','SCIENCE','HISTORY','BIOGRAPHY','MYSTERY','REFERENCE','EDUCATIONAL','OTHER']
                            .map(g => <option key={g} value={g}>{g.replace('_', ' ')}</option>)}
                    </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                        Description
                    </label>
                    <textarea
                        rows={3}
                        placeholder="Optional description..."
                        value={formData.description}
                        onChange={e => setFormData(d => ({ ...d, description: e.target.value }))}
                        style={{
                            width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                            borderRadius: '6px', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box'
                        }}
                    />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                        Cover image
                    </label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={e => setFormData(d => ({ ...d, cover_image: e.target.files[0] }))}
                    style={{
                        width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                        borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                        backgroundColor: 'white', color: '#111827',
                    }}
                />
                {formData.cover_image && (
                    <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#10b981' }}>
                        Selected: {formData.cover_image.name}
                    </p>
                )}
            </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)}
                    style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151', }}>
                    Cancel
                </button>
                <button type="submit"
                    style={{ padding: '9px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                    Add Book
                </button>
            </div>
        </form>
        </div>
        </div>
    )}
    {editingBook && editFormData && (
    <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', zIndex: 1000,
    }}>
        <div style={{
            backgroundColor: 'white', borderRadius: '12px', padding: '24px',
            width: '600px', maxHeight: '90vh', overflowY: 'auto',
        }}>
            <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600', color: '#111827' }}>
                Edit book — {editingBook}
            </h2>
            {editError && <AlertBox type="error" message={editError} onClose={() => setEditError(null)} />}
            <form onSubmit={handleUpdateBook}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    {[
                        { label: 'Title', key: 'title', type: 'text' },
                        { label: 'Author', key: 'author', type: 'text' },
                        { label: 'Publisher', key: 'publisher', type: 'text' },
                        { label: 'Subject Category', key: 'subject_category', type: 'text' },
                        { label: 'Publication Date', key: 'publication_date', type: 'date' },
                    ].map(({ label, key, type }) => (
                        <div key={key}>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                                {label}
                            </label>
                            <input
                                type={type}
                                value={editFormData[key]}
                                onChange={e => setEditFormData(d => ({ ...d, [key]: e.target.value }))}
                                style={{
                                    width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                                    backgroundColor: 'white', color: '#111827',
                                }}
                            />
                        </div>
                    ))}
                    {!user?.department && (
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                                Department
                            </label>
                            <select
                                value={editFormData.department}
                                onChange={e => setEditFormData(d => ({ ...d, department: e.target.value }))}
                                style={{
                                    width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                                    backgroundColor: 'white', color: '#111827',
                                }}
                            >
                                <option value="">No specific department</option>
                                {departments.map(dept => (
                                    <option key={dept.code} value={dept.code}>{dept.name} ({dept.code})</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Genre
                        </label>
                        <select
                            value={editFormData.genre}
                            onChange={e => setEditFormData(d => ({ ...d, genre: e.target.value }))}
                            style={{
                                width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box'
                            }}
                        >
                            {['FICTION','NON_FICTION','SCIENCE','HISTORY','BIOGRAPHY','MYSTERY','REFERENCE','EDUCATIONAL','OTHER']
                                .map(g => <option key={g} value={g}>{g.replace('_', ' ')}</option>)}
                        </select>
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Description
                        </label>
                        <textarea
                            rows={3}
                            value={editFormData.description}
                            onChange={e => setEditFormData(d => ({ ...d, description: e.target.value }))}
                            style={{
                                width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                borderRadius: '6px', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box'
                            }}
                        />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                            Cover image
                        </label>
                        {books.find(b => b.isbn === editingBook)?.cover_image && (
                            <div style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <img
                                    src={books.find(b => b.isbn === editingBook).cover_image}
                                    alt="Current cover"
                                    style={{ width: '40px', height: '56px', objectFit: 'cover', borderRadius: '4px' }}
                                />
                                <span style={{ fontSize: '12px', color: '#6b7280' }}>Current cover — choose a file below to replace it</span>
                            </div>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={e => setEditFormData(d => ({ ...d, cover_image: e.target.files[0] }))}
                            style={{
                                width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                                backgroundColor: 'white', color: '#111827',
                            }}
                        />
                        {editFormData.cover_image && (
                            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: '#10b981' }}>
                                Selected: {editFormData.cover_image.name}
                            </p>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                    <button type="button" onClick={() => { setEditingBook(null); setEditFormData(null); }}
                        style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '6px', background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151' }}>
                        Cancel
                    </button>
                    <button type="submit" disabled={editSaving}
                        style={{ padding: '9px 20px', backgroundColor: editSaving ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: editSaving ? 'not-allowed' : 'pointer', fontSize: '14px' }}>
                        {editSaving ? 'Saving...' : 'Save changes'}
                    </button>
                </div>
            </form>
        </div>
    </div>
    
)}
{showReport && (
        <ReportModal
            title="Inventory Report"
            subtitle={`Books in the library catalog — ${books.length} shown`}
            onClose={() => setShowReport(false)}
            columns={[
                { key: 'isbn', label: 'ISBN' },
                { key: 'title', label: 'Title' },
                { key: 'author', label: 'Author' },
                { key: 'subject_category', label: 'Subject' },
                { key: 'department', label: 'Dept' },
                { key: 'available_copies', label: 'Available' },
                { key: 'total_copies', label: 'Copies' },
            ]}
            rows={books}
        />
    )}  


                <input
                    type="text"
                    placeholder="Search by title, author, or ISBN..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1); 
                    }}
                    style={{
                        width: '100%',
                        marginBottom: '24px',
                        padding: '12px 16px',
                        border: '1px solid #d1d5db',
                        borderRadius: '8px',
                        fontSize: '16px',
                    }}
                />

                {loading ? (
                    <LoadingSpinner />
                ) : books.length > 0 ? (
                    <>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: '#111827' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#4facfe ', borderBottom: '2px solid #e5e7eb' }}>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>#</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Cover</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>ISBN</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Title</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Author</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Available</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Add Copy</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Edit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {books.map((book, index) => (
                                        <tr key={book.id || book.isbn} style={{ borderBottom: '1px solid #e5e7eb', cursor: 'pointer' }}
                                            onClick={() => setSelectedBook(book)}>
                                            <td style={{ padding: '12px', fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>
                                                {(currentPage - 1) * 20 + index + 1}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                {book.cover_image ? (
                                                    <img src={book.cover_image} alt={book.title}
                                                        style={{ width: '36px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                                ) : (
                                                    <div style={{ width: '36px', height: '50px', backgroundColor: '#e5e7eb', borderRadius: '4px',
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>
                                                        (BookOpen icon)
                                                    </div>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px', fontSize: '14px' }}>{book.isbn || 'N/A'}</td>
                                            <td style={{ padding: '12px', fontSize: '14px', fontWeight: '500' }}>{book.title}</td>
                                            <td style={{ padding: '12px', fontSize: '14px' }}>{book.author || 'Unknown'}</td>
                                            <td style={{ padding: '12px', fontSize: '14px', color: (book.available_copies || 0) > 0 ? '#10b981' : '#ef4444' }}>
                                                {book.available_copies || 0}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <button
                                                    onClick={e => { e.stopPropagation(); handleAddCopy(book.isbn); }}
                                                    disabled={addingCopyForIsbn === book.isbn}
                                                    style={{
                                                        backgroundColor: addingCopyForIsbn === book.isbn ? '#9ca3af' : '#10b981',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '6px 12px',
                                                        borderRadius: '4px',
                                                        cursor: addingCopyForIsbn === book.isbn ? 'not-allowed' : 'pointer',
                                                        fontSize: '13px',
                                                        fontWeight: '600',
                                                    }}
                                                >
                                                    {addingCopyForIsbn === book.isbn ? 'Adding...' : '+ Copy'}
                                                </button>
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <button
                                                    onClick={e => { e.stopPropagation(); openEditForm(book); }}
                                                    style={{
                                                        backgroundColor: '#3b82f6', color: 'white', border: 'none',
                                                        padding: '6px 12px', borderRadius: '4px', cursor: 'pointer',
                                                        fontSize: '13px', fontWeight: '600',
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div style={{ 
                                display: 'flex', 
                                justifyContent: 'center', 
                                gap: '8px', 
                                marginTop: '24px' 
                            }}>
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    style={{
                                        padding: '8px 12px',
                                        backgroundColor: currentPage === 1 ? '#e5e7eb' : '#3b82f6',
                                        color: currentPage === 1 ? '#6b7280' : 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    Previous
                                </button>
                                <span style={{ padding: '8px 12px' }}>
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    style={{
                                        padding: '8px 12px',
                                        backgroundColor: currentPage === totalPages ? '#e5e7eb' : '#3b82f6',
                                        color: currentPage === totalPages ? '#6b7280' : 'white',
                                        border: 'none',
                                        borderRadius: '4px',
                                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                        {searchTerm ? 'No books match your search' : 'No books found in inventory'}
                    </div>
                )}
                {selectedBook && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    }} onClick={() => setSelectedBook(null)}>
                        <div style={{
                            backgroundColor: 'white', borderRadius: '16px', padding: '28px',
                            width: '620px', maxHeight: '90vh', overflowY: 'auto',
                            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
                        }} onClick={e => e.stopPropagation()}>

                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '700', color: '#0f172a', maxWidth: '480px' }}>
                                    {selectedBook.title}
                                </h2>
                                <button onClick={() => setSelectedBook(null)} style={{
                                    background: 'none', border: 'none', fontSize: '22px',
                                    cursor: 'pointer', color: '#6b7280', lineHeight: 1,
                                }}>✕</button>
                            </div>

                            <div style={{ display: 'flex', gap: '24px' }}>
                            
                                <div style={{ flexShrink: 0 }}>
                                    {selectedBook.cover_image ? (
                                        <img src={selectedBook.cover_image} alt={selectedBook.title}
                                            style={{ width: '100px', height: '140px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }} />
                                    ) : (
                                        <div style={{
                                            width: '100px', height: '140px', backgroundColor: '#e5e7eb',
                                            borderRadius: '8px', display: 'flex', alignItems: 'center',
                                            justifyContent: 'center', fontSize: '32px',
                                        }}><BookOpen size={32} /></div>
                                    )}
                                </div>

                                {/* Details */}
                                <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                                    {[
                                        { label: 'Author', value: selectedBook.author },
                                        { label: 'ISBN', value: selectedBook.isbn },
                                        { label: 'Publisher', value: selectedBook.publisher },
                                        { label: 'Publication Date', value: selectedBook.publication_date },
                                        { label: 'Genre', value: selectedBook.genre?.replace('_', ' ') },
                                        { label: 'Subject Category', value: selectedBook.subject_category },
                                        { label: 'Department', value: selectedBook.department_name || selectedBook.department || 'General' },
                                        { label: 'Total Copies', value: selectedBook.total_copies },
                                    ].map(({ label, value }) => (
                                        <div key={label}>
                                            <p style={{ margin: '0 0 2px 0', fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                                {label}
                                            </p>
                                            <p style={{ margin: 0, fontSize: '14px', color: '#0f172a', fontWeight: '500' }}>
                                                {value || '—'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{
                                marginTop: '20px', padding: '14px 16px',
                                backgroundColor: '#f0fdf4', borderRadius: '10px',
                                border: '1px solid #bbf7d0',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            }}>
                                <span style={{ fontSize: '14px', fontWeight: '600', color: '#166534' }}>
                                    Available Copies
                                </span>
                                <span style={{
                                    backgroundColor: '#dcfce7', color: '#166534',
                                    padding: '4px 14px', borderRadius: '20px',
                                    fontSize: '16px', fontWeight: '700',
                                }}>
                                    {selectedBook.available_copies}
                                </span>
                            </div>

                            {selectedBook.description && (
                                <div style={{ marginTop: '16px' }}>
                                    <p style={{ margin: '0 0 6px 0', fontSize: '11px', fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        Description
                                    </p>
                                    <p style={{ margin: 0, fontSize: '14px', color: '#374151', lineHeight: '1.6' }}>
                                        {selectedBook.description}
                                    </p>
                                </div>
                            )}

                            {/* Action buttons */}
                            <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
                                <button onClick={() => { setSelectedBook(null); openEditForm(selectedBook); }}
                                    style={{
                                        padding: '9px 20px', backgroundColor: '#3b82f6', color: 'white',
                                        border: 'none', borderRadius: '8px', fontWeight: '600',
                                        fontSize: '14px', cursor: 'pointer',
                                    }}>
                                    Edit Book
                                </button>
                                <button onClick={() => setSelectedBook(null)}
                                    style={{
                                        padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: '8px',
                                        background: 'white', cursor: 'pointer', fontSize: '14px', color: '#374151',
                                    }}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
    );
};

export const LibrarianLoans = () => {
    const { user, isAuthenticated } = useAuth();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const loadLoans = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            let response;
            if (filter === 'overdue') {
                response = await loanService.getOverdueLoans();
            } else {
                response = await loanService.getAllLoans({ page_size: 100 });
            }
            const allLoans = response.data.results || response.data || [];
            
            let filteredLoans = allLoans;
            if (filter === 'active') {
                filteredLoans = allLoans.filter((l) => l.status === 'ACTIVE');
            }
            
            setLoans(filteredLoans);
        } catch (err) {
            setError('Failed to load loans: ' + (err.message || 'Unknown error'));
            console.error('Loans loading error:', err);
        } finally {
            setLoading(false);
        }
    }, [filter]);
    const getStatusStyles = (loan) => {
        if (loan.is_overdue) {
            return {
                bg: 'linear-gradient(135deg, #fee2e2 0%, #fca5a5 100%)',
                color: '#7f1d1d',
                label: 'OVERDUE',
            };
        }
        if (loan.status === 'ACTIVE') {
            return {
                bg: 'linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 100%)',
                color: '#065f46',
                label: 'ACTIVE',
            };
        }
        if (loan.status === 'RETURNED') {
            return {
                bg: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)',
                color: '#1e3a8a',
                label: 'RETURNED',
            };
        }
        return {
            bg: '#f3f4f6',
            color: '#374151',
            label: 'UNKNOWN',
        };
    };

    useEffect(() => {;
        const fetchData = async () => {
            await loadLoans();
        };
        fetchData();
    }, [loadLoans]);

    // Role check
    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }

    return (
            <div>
                <div style={{
                    background: 'linear-gradient(135deg, #3b82f6 100%)',
                    borderRadius: '16px',
                    padding: '24px 28px',
                    marginBottom: '24px',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(79, 172, 254, 0.25)',
                }}>
                <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Loan Management</h1>
            </div>
                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}

                <input
                    type="text"
                    placeholder="Search by patron or book..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%', marginBottom: '16px', padding: '11px 16px',
                        border: '1px solid #d1d5db', borderRadius: '8px',
                        fontSize: '14px', boxSizing: 'border-box',
                    }}
                />
                <div style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}>
                    {['all', 'active', 'overdue'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                padding: '8px 20px',
                                backgroundColor: filter === f ? '#4facfe' : '#f0f0f0',
                                color: filter === f ? 'white' : '#374151',
                                border: 'none',
                                borderRadius: '20px',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: '600',
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {f.toUpperCase()}
                            <span style={{
                                display: 'inline-block',
                                marginLeft: '6px',
                                backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#e0e0e0',
                                borderRadius: '10px',
                                padding: '0 8px',
                                fontSize: '11px',
                            }}>
                                {f === 'all' ? loans.length : 
                                 f === 'active' ? loans.filter(l => l.status === 'ACTIVE').length :
                                 loans.filter(l => l.is_overdue).length}
                            </span>
                        </button>
                    ))}
                </div>

                {loading ? (
                    <LoadingSpinner />
                ) : loans.length > 0 ? (
                    <div style={{ 
                        overflowX: 'auto',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#3b82f6', borderBottom: '2px solid #e2e8f0' }}>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patron</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Book</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Borrowed Date</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Due Date</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loans.filter(loan => {
                                    if (!searchTerm) return true;
                                    const term = searchTerm.toLowerCase();
                                    return (
                                        (loan.patron_username || '').toLowerCase().includes(term) ||
                                        (loan.patron_email || '').toLowerCase().includes(term) ||
                                        (loan.book_title || '').toLowerCase().includes(term)
                                    );
                                }).map((loan, index) => {
                                    const statusStyle = getStatusStyles(loan);
                                    return (
                                        <tr key={loan.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '12px 20px', fontSize: '13px', color: '#9ca3af' }}>{index + 1}</td>
                                            <td style={{ padding: '12px 20px', fontSize: '14px', color: '#0f172a' }}>
                                                {loan.patron_username || loan.patron?.username || loan.patron_email || 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px 20px', fontSize: '14px', color: '#334155' }}>
                                                {loan.book_title || loan.book?.title || 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px 20px', fontSize: '13px', color: '#64748b' }}>
                                                {loan.issue_date ? new Date(loan.issue_date).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px 20px', fontSize: '13px', color: loan.is_overdue ? '#dc2626': '#64748b', fontWeight: loan.is_overdue ? '600' : '400' }}>
                                                {loan.due_date ? new Date(loan.due_date).toLocaleDateString() : 'N/A'}
                                                {loan.is_overdue && (
                                                        <span style={{
                                                            marginLeft: '8px',
                                                            fontSize: '11px',
                                                            backgroundColor: '#fee2e2',
                                                            color: '#991b1b',
                                                            padding: '2px 8px',
                                                            borderRadius: '10px',
                                                            fontWeight: '600',
                                                        }}>
                                                            +{Math.ceil((new Date() - new Date(loan.due_date)) / (1000 * 60 * 60 * 24))}d
                                                        </span>
                                                )}
                                            </td>
                                            <td style={{ padding: '12px 20px'}}>
                                                <span style={{
                                                        backgroundColor:statusStyle.bg,
                                                        color:  statusStyle.color,
                                                        padding: '4px 14px',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        fontWeight: '600',
                                                        display: 'inline-block'
                                                    }}
                                                >
                                                    {statusStyle.label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                        No {filter !== 'all' ? filter : ''} loans found
                    </div>
                )}
            </div>
    );
};

export const LibrarianFines = () => {
    const { user, isAuthenticated } = useAuth();
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadFines = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fineService.getAllFines({ page_size: 100 });
            setFines(response.data.results || response.data || []);
        } catch (err) {
            setError('Failed to load fines: ' + (err.message || 'Unknown error'));
            console.error('Fines loading error:', err);
        } finally {
            setLoading(false);
        }
    }, []);



    useEffect(() => {
        const fetchData = async () => {
            await loadFines();
        }
        fetchData();
    }, [loadFines]);

    // Role check
    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }

    const totalOutstanding = fines
        .filter((f) => !f.is_paid)
        .reduce((sum, f) => sum + parseFloat(f.amount || 0), 0);

    return (
            <div>
                <div style={{
                    background: 'linear-gradient(135deg, #3b82f6 100%)',
                    borderRadius: '16px',
                    padding: '24px 28px',
                    marginBottom: '24px',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(79, 172, 254, 0.25)',
                }}>
                    <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Fine Management</h1>
                </div>
                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}

                <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Total Outstanding Fines</p>
                    <p style={{ margin: 0, fontSize: '36px', fontWeight: 'bold', color: '#ef4444' }}>
                        KES {totalOutstanding.toFixed(2)}
                    </p>
                </div>

                {loading ? (
                    <LoadingSpinner />
                ) : fines.length > 0 ? (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#f3f4f6', borderBottom: '2px solid #e5e7eb' }}>
                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Patron</th>
                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Book</th>
                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Amount</th>
                                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fines.map((fine) => (
                                    <tr key={fine.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                                        <td style={{ padding: '12px', fontSize: '14px' }}>
                                            {fine.patron_username || fine.patron?.username || fine.patron_email || 'N/A'}
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '14px' }}>
                                            {fine.book_title || fine.book?.title || 'N/A'}
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '14px', fontWeight: '600' }}>
                                            KES {parseFloat(fine.amount || 0).toFixed(2)}
                                        </td>
                                        <td style={{ padding: '12px', fontSize: '14px' }}>
                                            <span
                                                style={{
                                                    backgroundColor: fine.is_paid ? '#dcfce7' : '#fecaca',
                                                    color: fine.is_paid ? '#166534' : '#991b1b',
                                                    padding: '4px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '12px',
                                                    fontWeight: '600',
                                                    display: 'inline-block'
                                                }}
                                            >
                                                {fine.is_paid ? 'PAID' : 'UNPAID'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                        No fines found
                    </div>
                )}
            </div>
    );
};


export const LibrarianReservations = () => {
    const { user, isAuthenticated } = useAuth();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const [filter, setFilter] = useState('all');
    const [fulfilling, setFulfilling] = useState(null); // id of reservation being fulfilled
    const [searchTerm, setSearchTerm] = useState('');

    const loadReservations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await reservationService.getAllReservations({ page_size: 100 });
            setReservations(response.data.results || response.data || []);
        } catch (err) {
            setError('Failed to load reservations: ' + (err.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadReservations();
    }, [loadReservations]);

    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }

    const filtered = reservations.filter((r) => {
        const matchesFilter = filter === 'all' || r.status?.toUpperCase() === filter.toUpperCase();
        const term = searchTerm.toLowerCase();
        const matchesSearch = !searchTerm || 
            (r.patron_username || '').toLowerCase().includes(term) ||
            (r.patron_email || '').toLowerCase().includes(term) ||
            (r.book_title || '').toLowerCase().includes(term);
        return matchesFilter && matchesSearch;
    });

    const handleFulfill = async (id) => {
        setFulfilling(id);
        try {
            await reservationService.fulfillReservation(id);
            setSuccessMsg('Reservation fulfilled successfully.');
            loadReservations();
        } catch (err) {
            setError('Failed to fulfill reservation: ' + (err.response?.data?.error || err.message));
        } finally {
            setFulfilling(null);
            setTimeout(() => setSuccessMsg(null), 3000);
        }
    };

    const statusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'PENDING': return { bg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', color: '#92400e', border: '#f59e0b'};
            case 'FULFILLED': return { bg: 'linear-gradient(135deg, #a7f3d0 0%, #6ee7b7 100%)', color: '#065f46', border: '#10b981' };
            case 'CANCELLED': return { bg: 'linear-gradient(135deg, #fecaca 0%, #fca5a5 100%)', color: '#7f1d1d', border: '#ef4444' };
            default: return { bg: '#f3f4f6', color: '#374151', border: '#d1d5db' };
        }
    };

    return (
        <div>
             <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '24px 28px',
                marginBottom: '24px',
                color: 'white',
                boxShadow: '0 4px 20px rgba(240, 147, 251, 0.25)',
            }}>
                <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Reservations</h1>
                <p style={{ margin: '0 0 24px 0', color: 'black', fontSize: '14px' }}>
                    {reservations.length} total reservation{reservations.length !== 1 ? 's' : ''}
                </p>
            </div>
            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {successMsg && <AlertBox type="success" message={successMsg} />}

            <input
                type="text"
                placeholder="Search by patron or book..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{
                    width: '100%', marginBottom: '16px', padding: '11px 16px',
                    border: '1px solid #d1d5db', borderRadius: '8px',
                    fontSize: '14px', boxSizing: 'border-box',
                }}
            />
            <div style={{ marginBottom: '24px', display: 'flex', gap: '8px' }}>
                {['all', 'PENDING', 'FULFILLED', 'CANCELLED'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        style={{
                            padding: '8px 16px',
                            backgroundColor: filter === f ?  '#4facfe' : '#f0f0f0',
                            color: filter === f ? 'white' : '#374151',
                            border: filter === f ? 'none' : '1px solid #e0e0e0',
                            borderRadius: '20px',
                            cursor: 'pointer',
                            fontWeight: '500',
                            fontSize: '13px',
                            transition: 'all 0.2s ease',
                        }}
                    >
                        {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                        {f !== 'all' && (
                            <span style={{
                                marginLeft: '6px',
                                backgroundColor: filter === f ? 'rgba(255,255,255,0.2)' : '#e0e0e0',
                                borderRadius: '10px',
                                padding: '1px 7px',
                                fontSize: '11px',
                            }}>
                                {reservations.filter(r => r.status?.toUpperCase() === f).length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {loading ? (
                <LoadingSpinner />
            ) : filtered.length > 0 ? (
                <div style={{ 
                    overflowX: 'auto',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                    }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patron</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Book</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Queue Position</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reserved On</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((res, index) => {
                                const sc = statusColor(res.status);
                                return (
                                    <tr key={res.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '12px 20px', fontSize: '13px', color: '#9ca3af' }}>{index + 1}</td>
                                        <td style={{ padding: '12px 20px', fontSize: '14px',  color: '#0f172a' }}>
                                            {res.patron_username || res.patron?.username || res.patron_email ||'N/A'}
                                        </td>
                                        <td style={{ padding: '12px 20px', fontSize: '14px', fontWeight: '500',  color: '#0f172a' }}>
                                            {res.book_title || res.book?.title || 'N/A'}
                                        </td>
                                        <td style={{ padding: '12px 20px', fontSize: '14px', textAlign: 'center' }}>
                                            <span style={{
                                                backgroundColor: '#dbeafe',
                                                color: '#1e40af',
                                                borderRadius: '50%',
                                                width: '28px',
                                                height: '28px',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontWeight: '700',
                                                fontSize: '13px',
                                            }}>
                                                {res.queue_position || '—'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 20px', fontSize: '13px', color: '#64748b' }}>
                                            {res.created_at ? new Date(res.created_at).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td style={{ padding: '12px 20px' }}>
                                            <span style={{
                                                 display: 'inline-block',
                                                padding: '4px 14px',
                                                borderRadius: '20px',
                                                fontSize: '12px',
                                                fontWeight: '600',
                                                background: sc.bg,
                                                color: sc.color,
                                                border: `1px solid ${sc.border}`,
                                            }}>
                                                {res.status || 'PENDING'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px' }}>
                                            {res.status?.toUpperCase() === 'PENDING' ? (
                                                <button
                                                    onClick={() => handleFulfill(res.id)}
                                                    disabled={fulfilling === res.id}
                                                    style={{
                                                        backgroundColor: fulfilling === res.id ? '#9ca3af' : '#10b981',
                                                        color: 'white',
                                                        border: 'none',
                                                        padding: '6px 16px',
                                                        borderRadius: '6px',
                                                        cursor: fulfilling === res.id ? 'not-allowed' : 'pointer',
                                                        fontSize: '13px',
                                                        fontWeight: '600',
                                                        transition: 'background-color 0.2s ease',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        if (!fulfilling) e.currentTarget.style.backgroundColor = '#059669';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        if (!fulfilling) e.currentTarget.style.backgroundColor = '#10b981';
                                                    }}
                                                >
                                                    {fulfilling === res.id ? 'Processing...' : 'Fulfill'}
                                                </button>
                                            ) : (
                                                <span style={{ color: '#9ca3af', fontSize: '13px' }}>—</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                    <Clock size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0 }}>No {filter !== 'all' ? filter.toLowerCase() : ''} reservations found</p>
                </div>
            )}
        </div>
    );
};


export const LibrarianPatrons = () => {
    const { user, isAuthenticated } = useAuth();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [processingReturn, setProcessingReturn] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const [mpesaModal, setMpesaModal] = useState(null); // { loanId, amount }
    const [mpesaPhone, setMpesaPhone] = useState('');
    const [mpesaStep, setMpesaStep] = useState('input'); // 'input' | 'pin' | 'processing' | 'done'
    const [mpesaPin, setMpesaPin] = useState('');
    const [mpesaTransactionId, setMpesaTransactionId] = useState(null);
    const [mpesaProcessing, setMpesaProcessing] = useState(false);
    const [searchParams] = useSearchParams();
    const overdueOnly = searchParams.get('filter') === 'overdue';

    const loadLoans = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await loanService.getAllLoans({ page_size: 100 });
            setLoans(response.data.results || response.data || []);
        } catch (err) {
            setError('Failed to load patron data: ' + (err.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLoans();
    }, [loadLoans]);

    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }

    // Group loans by patron email to build patron list
    const patronMap = {};
    loans.forEach((loan) => {
        const email = loan.patron_email || loan.patron?.email || 'Unknown';
        const display = loan.patron_username || loan.patron?.username || email;
        const fullName = loan.patron_full_name || '';
        const regNumber = loan.patron_reg_number || '';
        if (!patronMap[email]) {
            patronMap[email] = { email, display, fullName, regNumber, activeLoans: 0, overdueLoans: 0, totalLoans: 0, loans: [] };
        }
        patronMap[email].totalLoans += 1;
        if (loan.status === 'ACTIVE') patronMap[email].activeLoans += 1;
        if (loan.is_overdue) patronMap[email].overdueLoans += 1;
        patronMap[email].loans.push(loan);
    });

    const patrons = Object.values(patronMap).filter((p) =>
        (p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.display.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.regNumber || '').toLowerCase().includes(searchTerm.toLowerCase())) &&
        (!overdueOnly || p.overdueLoans > 0)
    );

    const handleReturn = async (loanId, isOverdue, fineAmount) => {
        if (isOverdue && fineAmount > 0) {
            setMpesaModal({ loanId, amount: fineAmount });
            setMpesaStep('input');
            setMpesaPhone('');
            return;
        }
        await processReturn(loanId);
    };

    const [pollingActive, setPollingActive] = useState(false);

    const handleInitiateMpesa = async () => {
        if (!mpesaPhone || mpesaPhone.length < 9) {
            setError('Please enter a valid phone number');
            return;
        }
        setMpesaProcessing(true);
        try {
            const resp = await loanService.initiateMpesaStk(mpesaModal.loanId, mpesaPhone, mpesaModal.amount);
            setMpesaTransactionId(resp.data.transaction_id);
            setMpesaStep('pin');
            startPolling(resp.data.transaction_id);
        } catch (err) {
            setError(err.response?.data?.error || err.message || 'Failed to initiate M-Pesa');
        } finally {
            setMpesaProcessing(false);
        }
    };

    const startPolling = (checkoutRequestId) => {
        setPollingActive(true);
        const interval = setInterval(async () => {
            try {
                const resp = await loanService.getMpesaStatus(checkoutRequestId);
                if (resp.data.status === 'CONFIRMED') {
                    clearInterval(interval);
                    setPollingActive(false);
                    setSuccessMsg('Payment confirmed! Book returned.');
                    setMpesaStep('done');
                    loadLoans();
                } else if (resp.data.status === 'FAILED' || resp.data.status === 'CANCELLED') {
                    clearInterval(interval);
                    setPollingActive(false);
                    setError('Payment ' + resp.data.status.toLowerCase() + ': ' + (resp.data.result_desc || ''));
                    setMpesaStep('input');
                }
                // else still PENDING, keep polling
            } catch (err) {
                // transient errors, just keep trying
            }
        }, 3000); // poll every 3 seconds

        setTimeout(() => {
            clearInterval(interval);
            setPollingActive(false);
        }, 120000);
    };


    const processReturn = async (loanId) => {
        setProcessingReturn(loanId);
        try {
            const resp = await loanService.returnBook(loanId);
            // If backend returned a fine object and we initiated payment (mpesaTransactionId) or cash flow,
            // mark the fine as paid via the fines API.
            const fine = resp.data?.fine;
            if (fine && (mpesaTransactionId || mpesaStep === 'cash')) {
                try {
                    await fineService.payFine(fine.id);
                } catch (err) {
                    // Log but continue; front-end shows unpaid if pay failed
                    console.error('Failed to mark fine paid:', err);
                }
            }
            setSuccessMsg('Book returned successfully.');
            loadLoans();
        } catch (err) {
            setError('Failed to process return: ' + (err.response?.data?.error || err.message));
        } finally {
            setProcessingReturn(null);
            setTimeout(() => setSuccessMsg(null), 3000);
        }
    };

    const getAvatarGradient = (email) => {
        const gradients = [
            'linear-gradient(135deg, #667eea 100%)',
            'linear-gradient(135deg, #f093fb 100%)',
            'linear-gradient(135deg, #4facfe 100%)',
            'linear-gradient(135deg, #43e97b 100%)',
            'linear-gradient(135deg, #fa709a 100%)',
        ];
        return gradients[email.length % gradients.length];
    };

    return (
        <div>
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '24px 28px',
                marginBottom: '24px',
                color: 'white',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.25)',
            }}>
            <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Users</h1>
            <p style={{ margin: '0 0 24px 0', color: 'black', fontSize: '14px' }}>
                {patrons.length} user{patrons.length !== 1 ? 's' : ''} with loan history
            </p>
        </div>
            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {successMsg && <AlertBox type="success" message={successMsg} />}

            {/* Summary Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                {[
                    { label: 'Total Users', value: patrons.length, icon: <Users size={28} color="#1a73e8" /> },
                    { label: 'Active Loans', value: loans.filter(l => l.status === 'ACTIVE').length, icon: <BookMarked size={28} color="#1a73e8" /> },
                    { label: 'Overdue', value: loans.filter(l => l.is_overdue).length, icon: <AlertTriangle size={28} color="#1a73e8" />},
                ].map((stat) => (
                    <div key={stat.label} style={{
                        background: stat.gradient,
                        color: 'black',
                        borderRadius: '12px',
                        padding: '16px 20px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                        border: '2px solid transparent',
                        boxSizing: 'border-box',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                    }}
                     onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 8px 30px rgba(102, 126, 234, 0.35)';
                        e.currentTarget.style.borderColor = '#3b82f6';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(102, 126, 234, 0.25)';
                        e.currentTarget.style.borderColor = 'transparent';

                    }}>
                        <span style={{ background: 'rgba(255,255,255,0.15)',padding: '8px',borderRadius: '10px', display: 'flex' }}>{stat.icon}</span>
                        <div>
                            <div style={{ fontSize: '12px',opacity: 0.85, fontWeight: '500' }}>{stat.label}</div>
                            <div style={{ fontSize: '24px', fontWeight: '700', color: stat.color }}>{stat.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search */}
            <input
                type="text"
                placeholder="Search by name, username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                    width: '100%',
                    marginBottom: '24px',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '10px',
                    fontSize: '15px',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.2s ease',
                }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#667eea'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
            />

            {loading ? (
                <LoadingSpinner />
            ) : patrons.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {patrons.map((patron) => {
                        const avatarGradient = getAvatarGradient(patron.email);
                        const activeLoans = patron.loans.filter(l => l.status === 'ACTIVE');
                        return (
                            <div key={patron.email} style={{
                                backgroundColor: 'white',
                                borderRadius: '12px',
                                boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                overflow: 'hidden',
                                border: patron.overdueLoans > 0 ? '2px solid #fecaca' : '1px solid #e5e7eb',
                            }}>
                                {/* Patron Header */}
                                <div style={{
                                    padding: '16px 20px',
                                    borderBottom: '1px solid #f3f4f6',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    backgroundColor: patron.overdueLoans > 0 ? '#fff5f5' : '#fafafa',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '50%',
                                            background: avatarGradient,
                                            display: 'flex',
                                            alignItems: 'center', justifyContent: 'center',
                                            fontSize: '18px', fontWeight: '700', color: 'white',
                                        }}>
                                            {(patron.display || patron.email)[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: '600', fontSize: '15px', color: '#0f172a' }}>
                                                {patron.fullName || patron.display}
                                            </p>
                                            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                                                {patron.regNumber ? `${patron.regNumber} · ` : ''}{patron.totalLoans} loan{patron.totalLoans !== 1 ? 's' : ''} total
                                            </p>


                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {patron.activeLoans > 0 && (
                                            <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '3px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                                                {patron.activeLoans} active
                                            </span>
                                        )}
                                        {patron.overdueLoans > 0 && (
                                            <span style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '3px 12px', borderRadius: '12px', fontSize: '12px', fontWeight: '600' }}>
                                                {patron.overdueLoans} overdue
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Patron's Active Loans */}
                               {activeLoans.length > 0 ? (
                                    activeLoans.map((loan) => (
                                        <div key={loan.id} style={{
                                            padding: '12px 20px',
                                            borderBottom: '1px solid #f3f4f6',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            transition: 'background-color 0.2s ease',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                        >
                                            <div>
                                                <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#0f172a' }}>
                                                    📖 {loan.book_title || loan.book?.title || 'Unknown Book'}
                                                </p>
                                                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: loan.is_overdue ? '#ef4444' : '#6b7280' }}>
                                                    Due: {loan.due_date ? new Date(loan.due_date).toLocaleDateString() : 'N/A'}
                                                    {loan.is_overdue && ' — OVERDUE'}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleReturn(loan.id, loan.is_overdue, loan.fine_amount)}
                                                disabled={processingReturn === loan.id}
                                                style={{
                                                    backgroundColor: processingReturn === loan.id ? '#9ca3af' : '#4facfe',
                                                    color: 'white',
                                                    border: 'none',
                                                    padding: '6px 14px',
                                                    borderRadius: '6px',
                                                    cursor: processingReturn === loan.id ? 'not-allowed' : 'pointer',
                                                    fontSize: '13px',
                                                    fontWeight: '600',
                                                    transition: 'background-color 0.2s ease',
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!processingReturn) e.currentTarget.style.backgroundColor = '#3b82f6';
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!processingReturn) e.currentTarget.style.backgroundColor = '#4facfe';
                                                }}
                                            >
                                                {processingReturn === loan.id ? 'Processing...' : 'Return Book'}
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ padding: '12px 20px', color: '#6b7280', fontSize: '14px' }}>
                                        No active loans
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                    <Users size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0 }}>{searchTerm ? 'No users match your search' : 'No user activity yet'}</p>
                </div>
            )}
            {mpesaModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', width: '400px', textAlign: 'center' }}>
                        {mpesaStep === 'input' && (
                            <>
                                <div style={{ fontSize: '40px', marginBottom: '12px' }}>📱</div>
                                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>Overdue Fine Payment</h3>
                                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '4px' }}>Outstanding fine:</p>
                                <p style={{ fontSize: '28px', fontWeight: '800', color: '#ef4444', margin: '0 0 20px' }}>KES {mpesaModal.amount}</p>
                                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '16px' }}>Choose payment method:</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                                    <div>
                                        <input type="tel" placeholder="Enter M-Pesa number e.g. 0712345678" value={mpesaPhone} onChange={e => setMpesaPhone(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', marginBottom: '8px' }} />
                                        <button onClick={handleInitiateMpesa}
                                            disabled={mpesaProcessing}
                                            style={{ width: '100%', padding: '11px', backgroundColor: mpesaProcessing ? '#9ca3af' : '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: mpesaProcessing ? 'not-allowed' : 'pointer', fontSize: '14px' }}>
                                            {mpesaProcessing ? 'Sending...' : 'Pay via M-Pesa'}
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }} />
                                        <span style={{ fontSize: '12px', color: '#9ca3af' }}>or</span>
                                        <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }} />
                                    </div>
                                    <button onClick={() => setMpesaStep('cash')}
                                        style={{ width: '100%', padding: '11px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                                        Pay with Cash
                                    </button>
                                </div>
                                <button onClick={() => setMpesaModal(null)} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
                            </>
                        )}
                                {mpesaStep === 'pin' && (
                                    <>
                                        <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔐</div>
                                        <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700' }}>M-Pesa Payment Requested</h3>
                                        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '20px' }}>
                                            STK push sent to <strong>{mpesaPhone}</strong>.<br />Ask the patron to enter their PIN on their phone to confirm KES {mpesaModal.amount}.
                                        </p>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '12px' }}>
                                            <div style={{ width: '16px', height: '16px', border: '2px solid #e5e7eb', borderTopColor: '#10b981', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                            <span style={{ fontSize: '13px', color: '#64748b' }}>Waiting for confirmation...</span>
                                        </div>
                                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                                        <button onClick={() => setMpesaStep('input')} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
                                    </>
                                )}
                        {mpesaStep === 'processing' && (
                            <>
                                <div style={{ fontSize: '40px', marginBottom: '16px' }}>⏳</div>
                                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700' }}>Processing Payment...</h3>
                                <p style={{ color: '#64748b', fontSize: '13px' }}>Please wait while we confirm your M-Pesa payment.</p>
                            </>
                        )}
                        {mpesaStep === 'cash' && (
                            <>
                                <div style={{ fontSize: '40px', marginBottom: '12px' }}>💵</div>
                                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700' }}>Cash Payment</h3>
                                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '8px' }}>Collect</p>
                                <p style={{ fontSize: '28px', fontWeight: '800', color: '#0f172a', margin: '0 0 20px' }}>KES {mpesaModal.amount}</p>
                                <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>from the patron, then click <strong>Mark as Paid</strong> to complete the return.</p>
                                <button onClick={async () => {
                                    await processReturn(mpesaModal.loanId);
                                    setMpesaModal(null);
                                }} style={{ width: '100%', padding: '11px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px', marginBottom: '8px' }}>
                                    Mark as Paid & Return Book
                                </button>
                                <button onClick={() => setMpesaStep('input')} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: '13px' }}>Back</button>
                            </>
                        )}
                        {mpesaStep === 'done' && (
                            <>
                                <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
                                <h3 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: '700', color: '#166534' }}>Payment Confirmed!</h3>
                                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '20px' }}>Fine of KES {mpesaModal.amount} paid. Book successfully returned.</p>
                                <button onClick={() => setMpesaModal(null)} style={{ width: '100%', padding: '11px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}>
                                    Close
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};


export const LibrarianLogs = () => {
    const { user, isAuthenticated } = useAuth();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [showReport, setShowReport] = useState(false);

    const loadLogs = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {
                page: currentPage,
                page_size: 25,
                ...(searchTerm && { search: searchTerm }),
            };
            const response = await activityLogService.getAllLogs(params);
            const data = response.data;
            setLogs(data.results || data || []);
            setTotalPages(Math.ceil((data.count || 1) / 25));
        } catch (err) {
            setError('Failed to load activity logs: ' + (err.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    }, [currentPage, searchTerm]);

    useEffect(() => {
        const timer = setTimeout(() => loadLogs(), 400);
        return () => clearTimeout(timer);
    }, [loadLogs]);

    const hasLibrarianAccess = user?.permissions?.can_manage_books || 
        user?.permissions?.can_manage_loans || user?.permissions?.can_manage_fines || 
        user?.permissions?.can_view_reports || user?.permissions?.is_admin_level ||
        user?.permissions?.can_manage_users || user?.permissions?.can_manage_settings ||
        user?.permissions?.can_manage_departments;
    if (!isAuthenticated || !hasLibrarianAccess) {
        return <Navigate to="/" replace />;
    }

    const actionColor = (action) => {
        if (!action) return { bg: '#f3f4f6', color: '#374151', icon: '📋' };
        const a = action.toUpperCase();
        if (a.includes('CHECKOUT')) return { bg: '#dbeafe', color: '#1e40af', icon: <BookMarked size={16} color="#1e40af" /> };
        if (a.includes('RETURN')) return { bg: '#dcfce7', color: '#166534', icon:<BookCheck size={16} color="#166534" /> };
        if (a.includes('FINE')) return { bg: '#fee2e2', color: '#991b1b', icon: <Banknote size={16} color="#991b1b" /> };
        if (a.includes('RESERVATION')) return { bg: '#fef3c7', color: '#92400e', icon: <Clock size={16} color="#92400e" /> };
        if (a.includes('BOOK')) return { bg: '#f3e8ff', color: '#6b21a8', icon: <BookOpen size={16} color="#6b21a8" /> };
        return { bg: '#f3f4f6', color: '#374151', icon: <ClipboardList size={16} color="#374151" /> };
    };

    return (
        <div>
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '24px 28px',
                marginBottom: '24px',
                color: 'white',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.25)',
            }}>
                <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Activity Logs</h1>
                <p style={{ margin: '0 0 24px 0', color: 'black', fontSize: '14px' }}>
                    Full audit trail of all library activity
                </p>
            </div>
            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' }} className="no-print">
                <button onClick={() => setShowReport(true)}
                    style={{ padding: '10px 18px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Generate Report
                </button>
            </div>
            {/* Search */}
            <input
                type="text"
                placeholder="Search by action or description..."
                value={searchTerm}
                onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                }}
                style={{
                    width: '100%',
                    marginBottom: '24px',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '15px',
                    boxSizing: 'border-box',
                }}
            />

            {loading ? (
                <LoadingSpinner />
            ) : logs.length > 0 ? (
                <>
                    <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                        {logs.map((log, idx) => {
                            const ac = actionColor(log.action);
                            return (
                                <div key={log.id || idx} style={{
                                    padding: '14px 20px',
                                    borderBottom: idx < logs.length - 1 ? '1px solid #f3f4f6' : 'none',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '14px',
                                }}>
                                    {/* Icon */}
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '8px',
                                        backgroundColor: ac.bg,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '16px', flexShrink: 0,
                                    }}>
                                        {ac.icon}
                                    </div>
                                    {/* Content */}
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                                            <div>
                                                <span style={{
                                                    backgroundColor: ac.bg,
                                                    color: ac.color,
                                                    padding: '2px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '11px',
                                                    fontWeight: '700',
                                                    letterSpacing: '0.05em',
                                                    marginRight: '8px',
                                                }}>
                                                    {log.action || 'UNKNOWN'}
                                                </span>
                                                <span style={{ fontSize: '13px', color: '#374151' }}>
                                                    {log.user_username || log.user?.username || log.user_email || 'System'}
                                                </span>
                                            </div>
                                            <span style={{ fontSize: '12px', color: '#9ca3af', flexShrink: 0 }}>
                                                {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                                            </span>
                                        </div>
                                        {log.description && (
                                            <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#6b7280' }}>
                                                {log.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px', alignItems: 'center' }}>
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                style={{
                                    padding: '8px 14px',
                                    backgroundColor: currentPage === 1 ? '#e5e7eb' : '#3b82f6',
                                    color: currentPage === 1 ? '#9ca3af' : 'white',
                                    border: 'none', borderRadius: '4px',
                                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                    fontWeight: '500',
                                }}
                            >
                                Previous
                            </button>
                            <span style={{ padding: '8px 12px', fontSize: '14px', color: '#374151' }}>
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                style={{
                                    padding: '8px 14px',
                                    backgroundColor: currentPage === totalPages ? '#e5e7eb' : '#3b82f6',
                                    color: currentPage === totalPages ? '#9ca3af' : 'white',
                                    border: 'none', borderRadius: '4px',
                                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                                    fontWeight: '500',
                                }}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                    <ClipboardList size={48} color="#d1d5db" style={{ marginBottom: '12px' }} />
                    <p style={{ margin: 0 }}>{searchTerm ? 'No logs match your search' : 'No activity logged yet'}</p>
                </div>
            )}
            {showReport && (
                <ReportModal
                    title="Activity Log Report"
                    subtitle="Full audit trail of all library activity"
                    onClose={() => setShowReport(false)}
                    columns={[
                        { key: 'action', label: 'Action' },
                        { key: 'user_username', label: 'User', render: (row) => row.user_username || row.user_email || 'System' },
                        { key: 'description', label: 'Description' },
                        { key: 'timestamp', label: 'Time', render: (row) => row.timestamp ? new Date(row.timestamp).toLocaleString() : '—' },
                    ]}
                    rows={logs}
                />
            )}
        </div>
    );
};

export const LibrarianFineSettings = () => {
    const {isAuthenticated, hasPermission } = useAuth();
    const [config, setConfig] = useState({ flat_fee: '', daily_rate: '', weekly_interest_rate: '' });
    const [loanPeriods, setLoanPeriods] = useState({ STUDENT: 14, TEACHER: 21 });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savingPeriods, setSavingPeriods] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [activeTab, setActiveTab] = useState('fines');

    const canManageSettings = hasPermission('can_manage_settings');

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (!canManageSettings) {
        return <Navigate to="/librarian/dashboard" replace />;
    }

    useEffect(() => {
        const load = async () => {
            try {
                const [fineRes, periodsRes] = await Promise.all([
                    fineConfigService.getConfig(),
                    apiClient.get('/auth/loan-periods/'),
                ]);
                setConfig({
                    flat_fee: fineRes.data.flat_fee,
                    daily_rate: fineRes.data.daily_rate,
                    weekly_interest_rate: fineRes.data.weekly_interest_rate,
                });
                setLoanPeriods({
                    STUDENT: periodsRes.data.STUDENT || 14,
                    TEACHER: periodsRes.data.TEACHER || 21,
                });
            } catch {
                setError('Failed to load settings.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const handleSaveFines = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            await fineConfigService.updateConfig(config);
            setSuccess('Fine rates updated successfully.');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data ? JSON.stringify(err.response.data) : err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveLoanPeriods = async (e) => {
        e.preventDefault();
        setSavingPeriods(true);
        setError(null);
        try {
            const res = await apiClient.patch('/auth/loan-periods/', {
                STUDENT: loanPeriods.STUDENT,
                TEACHER: loanPeriods.TEACHER,
            });
            setLoanPeriods({
                STUDENT: res.data.STUDENT,
                TEACHER: res.data.TEACHER,
            });
            setSuccess('Loan periods saved successfully.');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            const d = err.response?.data;
            setError(d?.error || d?.message || err.message || 'Failed to save loan periods.');
        } finally {
            setSavingPeriods(false);
        }
    };

    const tabStyle = (tab) => ({
        padding: '10px 24px',
        border: 'none',
        borderBottom: activeTab === tab ? '3px solid #3b82f6' : '3px solid transparent',
        backgroundColor: 'transparent',
        color: activeTab === tab ? '#3b82f6' : '#6b7280',
        fontWeight: activeTab === tab ? '700' : '500',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.2s',
    });

    return (
        <div>
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px',
                padding: '24px 28px',
                marginBottom: '24px',
                color: 'white',
                boxShadow: '0 4px 20px rgba(59, 130, 246, 0.25)',
            }}>
                <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Settings</h1>
                <p style={{ margin: '0 0 24px 0', color: 'black', fontSize: '14px' }}>
                    Configure fine rates and loan periods
                </p>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} onClose={() => setSuccess(null)} />}

            <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
                <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
                    <button style={tabStyle('fines')} onClick={() => setActiveTab('fines')}>Fine Rates</button>
                    <button style={tabStyle('loans')} onClick={() => setActiveTab('loans')}>Loan Periods</button>
                </div>

                <div style={{ padding: '28px' }}>
                    {loading ? <LoadingSpinner /> : (
                        <>
                            {/* ── Fine Rates Tab ── */}
                            {activeTab === 'fines' && (
                                <form onSubmit={handleSaveFines}>
                                    <div style={{ display: 'grid', gap: '20px', maxWidth: '520px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                                Flat fee (KES)
                                            </label>
                                            <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#6b7280' }}>
                                                One-time fee charged immediately when a book becomes overdue
                                            </p>
                                            <input type="number" min="0" step="0.01" required
                                                value={config.flat_fee}
                                                onChange={e => setConfig(c => ({ ...c, flat_fee: e.target.value }))}
                                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box', backgroundColor: 'white', color: '#111827' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                                Daily rate (KES)
                                            </label>
                                            <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#6b7280' }}>
                                                Amount charged per day for the first 7 days overdue
                                            </p>
                                            <input type="number" min="0" step="0.01" required
                                                value={config.daily_rate}
                                                onChange={e => setConfig(c => ({ ...c, daily_rate: e.target.value }))}
                                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box', backgroundColor: 'white', color: '#111827' }} />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                                Weekly interest rate (%)
                                            </label>
                                            <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#6b7280' }}>
                                                Percentage increase applied to the daily rate every 7 days after the first week
                                            </p>
                                            <input type="number" min="0" step="0.01" required
                                                value={config.weekly_interest_rate}
                                                onChange={e => setConfig(c => ({ ...c, weekly_interest_rate: e.target.value }))}
                                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box', backgroundColor: 'white', color: '#111827' }} />
                                        </div>

                                        {/* Preview */}
                                        <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                                            <p style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>Example calculation</p>
                                            {(() => {
                                                const flat = parseFloat(config.flat_fee) || 0;
                                                const rate = parseFloat(config.daily_rate) || 0;
                                                const interest = parseFloat(config.weekly_interest_rate) || 0;
                                                const week2Rate = rate * (1 + interest / 100);
                                                const at14 = flat + (rate * 7);
                                                const at21 = flat + (rate * 7) + (week2Rate * 7);
                                                return (
                                                    <div style={{ fontSize: '13px', color: '#6b7280', display: 'grid', gap: '4px' }}>
                                                        <span>1–7 days: <strong style={{ color: '#111827' }}>KES {flat.toFixed(2)}</strong> (flat fee only)</span>
                                                        <span>14 days: <strong style={{ color: '#111827' }}>KES {at14.toFixed(2)}</strong></span>
                                                        <span>21 days: <strong style={{ color: '#111827' }}>KES {at21.toFixed(2)}</strong> (week 2 rate: KES {week2Rate.toFixed(2)}/day)</span>
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                                        <button type="submit" disabled={saving}
                                            style={{ padding: '10px 24px', backgroundColor: saving ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '14px', cursor: saving ? 'not-allowed' : 'pointer' }}>
                                            {saving ? 'Saving...' : 'Save Fine Rates'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* ── Loan Periods Tab ── */}
                            {activeTab === 'loans' && (
                                <form onSubmit={handleSaveLoanPeriods}>
                                    <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#6b7280' }}>
                                        Set how many days each user type is allowed to borrow a book.
                                    </p>
                                    <div style={{ display: 'grid', gap: '20px', maxWidth: '520px' }}>
                                        {[
                                            { role: 'STUDENT', label: 'Student', description: 'Default loan duration for all students' },
                                            { role: 'TEACHER', label: 'Teacher', description: 'Default loan duration for all teachers' },
                                        ].map(({ role, label, icon, description }) => (
                                            <div key={role} style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px 20px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div>
                                                        <p style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: '600', color: '#0f172a' }}>
                                                            {icon} {label}
                                                        </p>
                                                        <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>{description}</p>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            max="365"
                                                            value={loanPeriods[role]}
                                                            onChange={e => setLoanPeriods(p => ({ ...p, [role]: parseInt(e.target.value) || 1 }))}
                                                            style={{ width: '80px', padding: '8px 10px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '16px', fontWeight: '600', textAlign: 'center', backgroundColor: 'white', color: '#111827' }}
                                                        />
                                                        <span style={{ fontSize: '13px', color: '#6b7280' }}>days</span>
                                                    </div>
                                                </div>
                                                <div style={{ marginTop: '10px', fontSize: '12px', color: '#9ca3af' }}>
                                                    = {Math.floor(loanPeriods[role] / 7)} week{Math.floor(loanPeriods[role] / 7) !== 1 ? 's' : ''}
                                                    {loanPeriods[role] % 7 > 0 ? ` and ${loanPeriods[role] % 7} day${loanPeriods[role] % 7 !== 1 ? 's' : ''}` : ''}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                                        <button type="submit" disabled={savingPeriods}
                                            style={{ padding: '10px 24px', backgroundColor: savingPeriods ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '14px', cursor: savingPeriods ? 'not-allowed' : 'pointer' }}>
                                            {savingPeriods ? 'Saving...' : 'Save Loan Periods'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export const LibrarianDepartments = () => {
    const {isAuthenticated, hasPermission } = useAuth();
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [newDept, setNewDept] = useState({ code: '', name: '' });
    const [creating, setCreating] = useState(false);
    const [deletingCode, setDeletingCode] = useState(null);

    const loadDepartments = useCallback(async () => {
        setLoading(true);
        try {
            const res = await departmentService.getAll();
            setDepartments(res.data.results || res.data || []);
        } catch (err) {
            setError('Failed to load departments.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadDepartments(); }, [loadDepartments]);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (!hasPermission('can_manage_departments')) {
        return <Navigate to="/librarian/dashboard" replace />;
    }

    const handleCreate = async (e) => {
        e.preventDefault();
        setCreating(true);
        setError(null);
        try {
            await departmentService.create({ code: newDept.code.toUpperCase(), name: newDept.name });
            setSuccess(`Department "${newDept.name}" created successfully.`);
            setNewDept({ code: '', name: '' });
            loadDepartments();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create department.');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (code) => {
        if (!window.confirm(`Delete department "${code}"? This cannot be undone.`)) return;
        setDeletingCode(code);
        try {
            await departmentService.delete(code);
            setSuccess(`Department "${code}" deleted.`);
            loadDepartments();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to delete department.');
        } finally {
            setDeletingCode(null);
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px', padding: '24px 28px',
                marginBottom: '24px', color: 'white',
                boxShadow: '0 4px 20px rgba(59,130,246,0.25)',
            }}>
                <h1 style={{ margin: '0 0 4px 0', fontSize: '28px', fontWeight: 'bold', color: '#111827' }}>
                    Department Management
                </h1>
                <p style={{ margin: 0, color: 'black', fontSize: '14px' }}>
                    Create and manage library departments
                </p>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} />}

            {/* Create Form */}
            <div style={{
                backgroundColor: 'white', border: '1px solid #e5e7eb',
                borderRadius: '12px', padding: '24px', marginBottom: '28px',
            }}>
                <h2 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600', color: '#111827' }}>
                    Add New Department
                </h2>
                <form onSubmit={handleCreate}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '12px', alignItems: 'end' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                                Code (e.g. CS)
                            </label>
                            <input
                                type="text"
                                required
                                maxLength={10}
                                placeholder="CS"
                                value={newDept.code}
                                onChange={e => setNewDept(d => ({ ...d, code: e.target.value }))}
                                style={{
                                    width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                                    backgroundColor: 'white', color: '#111827',
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                                Full Name
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Computer Science"
                                value={newDept.name}
                                onChange={e => setNewDept(d => ({ ...d, name: e.target.value }))}
                                style={{
                                    width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
                                    borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
                                    backgroundColor: 'white', color: '#111827',
                                }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={creating}
                            style={{
                                padding: '9px 20px', backgroundColor: creating ? '#9ca3af' : '#3b82f6',
                                color: 'white', border: 'none', borderRadius: '6px',
                                fontWeight: '600', fontSize: '14px',
                                cursor: creating ? 'not-allowed' : 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {creating ? 'Creating...' : '+ Add Department'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Departments List */}
            {loading ? <LoadingSpinner /> : departments.length > 0 ? (
                <div style={{
                    backgroundColor: 'white', borderRadius: '12px',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden',
                }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Code</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Name</th>
                                <th style={{ padding: '14px 20px', textAlign: 'right', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {departments.map((dept) => (
                                <tr key={dept.code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '14px 20px' }}>
                                        <span style={{
                                            backgroundColor: '#dbeafe', color: '#1e40af',
                                            padding: '4px 10px', borderRadius: '6px',
                                            fontSize: '13px', fontWeight: '700',
                                        }}>
                                            {dept.code}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 20px', fontSize: '14px', color: '#0f172a', fontWeight: '500' }}>
                                        {dept.name}
                                    </td>
                                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleDelete(dept.code)}
                                            disabled={deletingCode === dept.code}
                                            style={{
                                                backgroundColor: deletingCode === dept.code ? '#9ca3af' : '#fee2e2',
                                                color: deletingCode === dept.code ? 'white' : '#991b1b',
                                                border: 'none', padding: '6px 14px',
                                                borderRadius: '6px', fontSize: '13px',
                                                fontWeight: '600', cursor: deletingCode === dept.code ? 'not-allowed' : 'pointer',
                                            }}
                                        >
                                            {deletingCode === dept.code ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280' }}>
                    No departments found. Add one above.
                </div>
            )}
        </div>
    );
};

export const LibrarianRoleTitles = () => {
    const { user, isAuthenticated } = useAuth();
    const [titles, setTitles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [newTitle, setNewTitle] = useState('');
    const [creating, setCreating] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const isHeadLibrarian = user?.role === 'LIBRARIAN' && !user?.department;

    const loadTitles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await roleTitleService.getAll();
            setTitles(res.data.results || res.data || []);
        } catch {
            setError('Failed to load role titles.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadTitles(); }, [loadTitles]);

    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN' || !isHeadLibrarian) {
        return <Navigate to="/librarian/dashboard" replace />;
    }

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newTitle.trim()) return;
        setCreating(true);
        setError(null);
        try {
            await roleTitleService.create(newTitle.trim());
            setSuccess(`"${newTitle}" added.`);
            setNewTitle('');
            loadTitles();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.name?.[0] || 'Failed to add title.');
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"? Users with this title will lose it.`)) return;
        setDeletingId(id);
        try {
            await roleTitleService.delete(id);
            setSuccess(`"${name}" deleted.`);
            loadTitles();
            setTimeout(() => setSuccess(null), 3000);
        } catch {
            setError('Failed to delete title.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div>
            <div style={{
                background: 'linear-gradient(135deg, #3b82f6 100%)',
                borderRadius: '16px', padding: '24px 28px',
                marginBottom: '24px', color: 'white',
                boxShadow: '0 4px 20px rgba(59,130,246,0.25)',
            }}>
                <h1 style={{ margin: '0 0 4px', fontSize: '28px', fontWeight: 'bold', color: '#111827' }}>
                    Role Titles
                </h1>
                <p style={{ margin: 0, color: 'black', fontSize: '14px' }}>
                    Define optional titles (e.g. "Head of Department") to assign to users
                </p>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} />}

            <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '28px' }}>
                <h2 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '600', color: '#111827' }}>Add New Title</h2>
                <form onSubmit={handleCreate}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'end' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', marginBottom: '6px', color: '#374151' }}>
                                Title Name
                            </label>
                            <input type="text" required placeholder="e.g. Head of Department"
                                value={newTitle} onChange={e => setNewTitle(e.target.value)}
                                style={{ width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box', backgroundColor: 'white', color: '#111827' }} />
                        </div>
                        <button type="submit" disabled={creating}
                            style={{ padding: '9px 20px', backgroundColor: creating ? '#9ca3af' : '#3b82f6', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '14px', cursor: creating ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap' }}>
                            {creating ? 'Adding...' : '+ Add Title'}
                        </button>
                    </div>
                </form>
            </div>

            {loading ? <LoadingSpinner /> : titles.length > 0 ? (
                <div style={{ backgroundColor: 'white', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Title</th>
                                <th style={{ padding: '14px 20px', textAlign: 'right', fontSize: '12px', fontWeight: '600', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {titles.map(t => (
                                <tr key={t.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '14px 20px', fontSize: '14px', color: '#0f172a', fontWeight: '500' }}>{t.name}</td>
                                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                                        <button onClick={() => handleDelete(t.id, t.name)} disabled={deletingId === t.id}
                                            style={{ backgroundColor: deletingId === t.id ? '#9ca3af' : '#fee2e2', color: deletingId === t.id ? 'white' : '#991b1b', border: 'none', padding: '6px 14px', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: deletingId === t.id ? 'not-allowed' : 'pointer' }}>
                                            {deletingId === t.id ? 'Deleting...' : 'Delete'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#9ca3af' }}>No role titles yet. Add one above.</div>
            )}
        </div>
    );
};