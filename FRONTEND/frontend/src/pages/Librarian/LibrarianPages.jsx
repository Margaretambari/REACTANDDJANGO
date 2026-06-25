import { useState, useEffect, useCallback } from 'react';
import { StatsCard, LoadingSpinner, AlertBox } from '../../components/SharedComponents';
import { Card } from '../../components/FormComponents';
import { bookService, bookCopyService, loanService, fineService, reservationService, activityLogService, fineConfigService } from '../../services/libraryService';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Navigate } from 'react-router-dom';
import {BookOpen, BookCheck, BookMarked, AlertTriangle,
    Clock, Banknote, Users, ClipboardList
} from 'lucide-react';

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

    const loadDashboardData = useCallback(async () => {
        // Verify librarian role
        if (user?.role?.toUpperCase() !== 'LIBRARIAN') {
            setError('Access denied: Librarian privileges required');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            
            const results = await Promise.allSettled([
                bookService.getAllBooks({ page_size: 1 }), 
                loanService.getAllLoans({ page_size: 100 }),
                fineService.getOutstandingFines(),
                reservationService.getAllReservations({ page_size: 100 }),
            ]);

            const [booksResult, loansResult, finesResult, reservationsResult] = results;

            
            let totalBooks = 0;
            let availableBooks = 0;
            if (booksResult.status === 'fulfilled') {
                totalBooks = booksResult.value.data.count || booksResult.value.data.length || 0;
                if (booksResult.value.data.results) {
                    availableBooks = booksResult.value.data.results.filter((b) => b.available_copies > 0).length;
                } else if (Array.isArray(booksResult.value.data)) {
                    availableBooks = booksResult.value.data.filter((b) => b.available_copies > 0).length;
                }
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
                const reservations = reservationsResult.value.data.results || reservationsResult.value.data || [];
                pendingReservations = reservations.filter((r) => r.status === 'PENDING').length;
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
    
    if (user?.role?.toUpperCase() !== 'LIBRARIAN') {
        return <Navigate to="/" replace />;
    }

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
                    <StatsCard title="Total Books" value={stats.totalBooks.toLocaleString()} icon={<BookOpen size={28} color="black" />} />
                    <StatsCard title="Available" value={stats.availableBooks.toLocaleString()} icon={<BookCheck size={28} color="black" />} />
                    <StatsCard title="Active Loans" value={stats.activeLoans.toLocaleString()} icon={<BookMarked size={28} color="black" />} />
                    <StatsCard title="Overdue" value={stats.overdueLoans.toLocaleString()} icon={<AlertTriangle size={28} color="black" />} />
                    <StatsCard title="Reservations" value={stats.pendingReservations.toLocaleString()} icon={<Clock size={28} color="black" />} />
                    <StatsCard
                        title="Outstanding Fines"
                        value={`KES ${stats.outstandingFines.toFixed(2)}`}
                        icon={<Banknote size={28} color="black" />} 
                    />
                </div>

                <Card title="Recent Activity" style={{ borderRadius: '12px', borderLeft: '4px solid #667eea' }}>
                    {recentLoans.length > 0 ? (
                        <div style={{ fontSize: '14px' }}>
                            {recentLoans.map((loan, idx) => (
                                <div
                                    key={loan.id || idx}
                                    style={{
                                        padding: '12px 0',
                                        borderBottom: idx < recentLoans.length - 1 ? '1px solid #f0f0f0' : 'none',
                                        paddingLeft: '8px',
                                        borderLeft: '3px solid transparent',
                                        transition: 'all 0.2s ease',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderLeftColor = '#667eea';
                                        e.currentTarget.style.backgroundColor = '#f8f9ff';
                                        e.currentTarget.style.borderRadius = '4px';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderLeftColor = 'transparent';
                                        e.currentTarget.style.backgroundColor = 'transparent';
                                    }}
                                >
                                    <p style={{ margin: 0, fontWeight: '500', color: '#1a1a2e' }}>
                                        {loan.patron_email || loan.patron?.email} - {loan.book_title || loan.book?.title}
                                    </p>
                                    <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '12px' }}>
                                        Due: {new Date(loan.due_date).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p style={{ color: '#6b7280' }}>No recent activity</p>
                    )}
                </Card>
            </div>
    );
};

export const LibrarianInventory = () => {
    const { user, isAuthenticated } = useAuth();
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
        // Debounce search
        const timer = setTimeout(() => {
            loadBooks();
        }, 500);
        
        return () => clearTimeout(timer);
    }, [searchTerm, currentPage, loadBooks]);

    // Role check
    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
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

    {formSuccess && <AlertBox type="success" message={formSuccess} />}
    {copySuccess && <AlertBox type="success" message={copySuccess} />}

    {isFormOpen && (
     <div style={{
        backgroundColor: 'white', border: '1px solid #e5e7eb',
        borderRadius: '12px', padding: '24px', marginBottom: '24px'
     }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '600' }}>New Book</h2>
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
                            {['CS','LW','MD','BS','ED'].map(code => (
                                <option key={code} value={code}>{code}</option>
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
                                {['CS','LW','MD','BS','ED'].map(code => (
                                    <option key={code} value={code}>{code}</option>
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


                <input
                    type="text"
                    placeholder="Search by title, author, or ISBN..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1); // Reset to first page on new search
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
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Cover</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>ISBN</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Title</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Author</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Total Copies</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Available</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Add Copy</th>
                                        <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600' }}>Edit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {books.map((book) => (
                                        <tr key={book.id || book.isbn} style={{ borderBottom: '1px solid #e5e7eb' }}>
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
                                            <td style={{ padding: '12px', fontSize: '14px' }}>{book.total_copies || 0}</td>
                                            <td style={{ padding: '12px', fontSize: '14px', color: (book.available_copies || 0) > 0 ? '#10b981' : '#ef4444' }}>
                                                {book.available_copies || 0}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <button
                                                    onClick={() => handleAddCopy(book.isbn)}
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
                                                    onClick={() => openEditForm(book)}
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
            </div>
    );
};

export const LibrarianLoans = () => {
    const { user, isAuthenticated } = useAuth();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');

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
    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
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
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patron</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Book</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Borrowed Date</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Due Date</th>
                                    <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600', color: 'black', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loans.map((loan) => {
                                    const statusStyle = getStatusStyles(loan);
                                    return (
                                        <tr key={loan.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '12px 20px', fontSize: '14px', color: '#0f172a' }}>
                                                {loan.patron_email || loan.patron?.email || 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px 20px', fontSize: '14px', color: '#334155' }}>
                                                {loan.book_title || loan.book?.title || 'N/A'}
                                            </td>
                                            <td style={{ padding: '12px 20px', fontSize: '13px', color: '#64748b' }}>
                                                {loan.borrow_date ? new Date(loan.borrow_date).toLocaleDateString() : 'N/A'}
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
    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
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
                                            {fine.patron_email || fine.patron?.email || 'N/A'}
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

    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
        return <Navigate to="/" replace />;
    }

    const filtered = reservations.filter((r) => {
        if (filter === 'all') return true;
        return r.status?.toUpperCase() === filter.toUpperCase();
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

            {/* Filter Tabs */}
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
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patron</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Book</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Queue Position</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Reserved On</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                                <th style={{ padding: '14px 20px', textAlign: 'left', fontWeight: '600',color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.map((res) => {
                                const sc = statusColor(res.status);
                                return (
                                    <tr key={res.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                        <td style={{ padding: '12px 20px', fontSize: '14px',  color: '#0f172a' }}>
                                            {res.patron_email || res.patron?.email || 'N/A'}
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

    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
        return <Navigate to="/" replace />;
    }

    // Group loans by patron email to build patron list
    const patronMap = {};
    loans.forEach((loan) => {
        const email = loan.patron_email || loan.patron?.email || 'Unknown';
        if (!patronMap[email]) {
            patronMap[email] = { email, activeLoans: 0, overdueLoans: 0, totalLoans: 0, loans: [] };
        }
        patronMap[email].totalLoans += 1;
        if (loan.status === 'ACTIVE') patronMap[email].activeLoans += 1;
        if (loan.is_overdue) patronMap[email].overdueLoans += 1;
        patronMap[email].loans.push(loan);
    });

    const patrons = Object.values(patronMap).filter((p) =>
        p.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleReturn = async (loanId) => {
        setProcessingReturn(loanId);
        try {
            await loanService.returnBook(loanId);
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
                    { label: 'Total Users', value: patrons.length, icon: <Users size={28} color="white" />, gradient: 'linear-gradient(135deg, #4facfe 100%)' },
                    { label: 'Active Loans', value: loans.filter(l => l.status === 'ACTIVE').length, icon: <BookMarked size={28} color="white" />, gradient: 'linear-gradient(135deg, #43e97b 100%)' },
                    { label: 'Overdue', value: loans.filter(l => l.is_overdue).length, icon: <AlertTriangle size={28} color="white" />, gradient: 'linear-gradient(135deg,#f5576c 100%)' },
                ].map((stat) => (
                    <div key={stat.label} style={{
                        background: stat.gradient,
                        color: 'white',
                        borderRadius: '12px',
                        padding: '16px 20px',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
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
                placeholder="Search by user email..."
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
                                            {patron.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p style={{ margin: 0, fontWeight: '600', fontSize: '15px', color: '#0f172a' }}>{patron.email}</p>
                                            <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                                                {patron.totalLoans} loan{patron.totalLoans !== 1 ? 's' : ''} total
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
                                                onClick={() => handleReturn(loan.id)}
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

    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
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
                                                    {log.user_email || log.user?.email || 'System'}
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
        </div>
    );
};

export const LibrarianFineSettings = () => {
    const { user, isAuthenticated } = useAuth();
    const [config, setConfig] = useState({ flat_fee: '', daily_rate: '', weekly_interest_rate: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const isHeadLibrarian = user?.role === 'LIBRARIAN' && !user?.department;
    
    // ✅ Redirect if not Head Librarian
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    if (user?.role?.toUpperCase() !== 'LIBRARIAN') {
        return <Navigate to="/" replace />;
    }
    if (!isHeadLibrarian) {
        return <Navigate to="/librarian/dashboard" replace />;
    }

    useEffect(() => {
        const load = async () => {
            try {
                const res = await fineConfigService.getConfig();
                setConfig({
                    flat_fee: res.data.flat_fee,
                    daily_rate: res.data.daily_rate,
                    weekly_interest_rate: res.data.weekly_interest_rate,
                });
            } catch {
                setError('Failed to load fine configuration.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (!isAuthenticated || user?.role?.toUpperCase() !== 'LIBRARIAN') {
        return <Navigate to="/" replace />;
    }

    const handleSave = async (e) => {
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
                <h1 style={{ margin: '0 0 8px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>Fine Rate Settings</h1>
                <p style={{ margin: '0 0 24px 0', color: 'black', fontSize: '14px' }}>
                    Configure how fines are calculated for overdue books
                </p>
            </div>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {success && <AlertBox type="success" message={success} onClose={() => setSuccess(null)} />}

            {loading ? <LoadingSpinner /> : (
                <div style={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', maxWidth: '560px' }}>
                    <form onSubmit={handleSave}>
                        <div style={{ display: 'grid', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                   Flat fee (KES)
                                </label>
                                <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#6b7280' }}>
                                    One-time fee charged immediately when a book becomes overdue
                                </p>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={config.flat_fee}
                                    onChange={e => setConfig(c => ({ ...c, flat_fee: e.target.value }))}
                                    style={{
                                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                                        borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box',
                                        backgroundColor: 'white', color: '#111827',
                                    }}
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                    Daily rate (KES)
                                </label>
                                <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#6b7280' }}>
                                    Amount charged per day for the first 7 days overdue
                                </p>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={config.daily_rate}
                                    onChange={e => setConfig(c => ({ ...c, daily_rate: e.target.value }))}
                                    style={{
                                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                                        borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box',
                                        backgroundColor: 'white', color: '#111827',
                                    }}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '6px', color: '#374151' }}>
                                    Weekly interest rate (%)
                                </label>
                                <p style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#6b7280' }}>
                                    Percentage increase applied to the daily rate every 7 days after the first week
                                </p>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={config.weekly_interest_rate}
                                    onChange={e => setConfig(c => ({ ...c, weekly_interest_rate: e.target.value }))}
                                    style={{
                                        width: '100%', padding: '10px 12px', border: '1px solid #d1d5db',
                                        borderRadius: '6px', fontSize: '15px', boxSizing: 'border-box',
                                        backgroundColor: 'white', color: '#111827',
                                    }}
                                />
                            </div>

                            {/* Preview box */}
                            <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px' }}>
                                <p style={{ margin: '0 0 8px 0', fontSize: '13px', fontWeight: '600', color: '#374151' }}>Example calculation</p>
                                {(() => {
                                    const flat = parseFloat(config.flat_fee) || 0;
                                    const rate = parseFloat(config.daily_rate) || 0;
                                    const interest = parseFloat(config.weekly_interest_rate) || 0;
                                    const week2Rate = rate * (1 + interest / 100);
                                    const at14days = flat + (rate * 7);
                                    const at21days = flat + (rate * 7) + (week2Rate * 7);
                                    return (
                                        <div style={{ fontSize: '13px', color: '#6b7280', display: 'grid', gap: '4px' }}>
                                            <span>1-7 days overdue: <strong style={{ color: '#111827' }}>KES {flat.toFixed(2)}</strong>(flat fee only)</span>
                                            <span>14 days overdue: <strong style={{ color: '#111827' }}>KES {at14days.toFixed(2)}</strong> (flat + week 1 daily)</span>
                                            <span>21 days overdue: <strong style={{ color: '#111827' }}>KES {at21days.toFixed(2)}</strong> (week 2 rate: KES {week2Rate.toFixed(2)}/day)</span>
                                        </div>
                                    );
                                })()}
                            </div>

                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
                            <button
                                type="submit"
                                disabled={saving}
                                style={{
                                    padding: '10px 24px', backgroundColor: saving ? '#9ca3af' : '#3b82f6',
                                    color: 'white', border: 'none', borderRadius: '6px',
                                    fontWeight: '600', fontSize: '14px',
                                    cursor: saving ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {saving ? 'Saving...' : 'Save rates'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};