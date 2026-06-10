import { useState, useEffect, useCallback } from 'react';
import {
    BookCard,
    LoadingSpinner,
    SearchBar,
    Button,
    AlertBox,
} from '../../components/SharedComponents';
import { Modal } from '../../components/FormComponents';
import { bookService, loanService, fineService, reservationService } from '../../services/libraryService';
import { formatDate } from '../../utils/helpers';
import { useAuth } from '../../hooks/useAuth.jsx';
import { Navigate } from 'react-router-dom';import {
    BookOpen, BookMarked, Clock, PartyPopper
} from 'lucide-react';

export const StudentCatalog = () => {
    const { user, isAuthenticated } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGenre] = useState('');
    const [selectedBook, setSelectedBook] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [checkingOut, setCheckingOut] = useState(false);
    const [reserving, setReserving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    
    const loadBooks = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = {};
            if (searchTerm) params.search = searchTerm;
            if (selectedGenre) params.genre = selectedGenre;
            params.page_size = 50;

            const response = await bookService.getAllBooks(params);
            setBooks(response.data.results || response.data || []);
        } catch (err) {
            setError('Failed to load books: ' + (err.message || 'Unknown error'));
            console.error('Load books error:', err);
        } finally {
            setLoading(false);
        }
    }, [searchTerm, selectedGenre]);

    useEffect(() => {
        // Debounce search
        const timer = setTimeout(() => {
            loadBooks();
        }, 300);
        
        return () => clearTimeout(timer);
    }, [searchTerm, selectedGenre, loadBooks]);

    const handleCheckout = async (book) => {
        if (!book.available_copies || book.available_copies <= 0) {
            setError('This book is not available for checkout');
            return;
        }

        setCheckingOut(true);
        setError(null);
        try {
            const copiesResponse = await bookService.getBookCopies(book.isbn);
        const copies = copiesResponse.data.results || copiesResponse.data || [];
        const availableCopy = copies.find(c => c.status === 'AVAILABLE');

        if (!availableCopy) {
            setError('No available copies found for this book');
            return;
        }
            await loanService.checkout( availableCopy.id );
            setSuccessMessage(`Successfully checked out "${book.title}"`);
            setShowModal(false);
            setSelectedBook(null);
            
            // Refresh the book list to update available copies
            setTimeout(() => {
                loadBooks();
                setTimeout(() => setSuccessMessage(''), 3000);
            }, 500);
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Checkout failed';
            setError(errorMsg);
            console.error('Checkout error:', err);
        } finally {
            setCheckingOut(false);
        }
    };

    const handleReserve = async (book) => {
        if (!book.available_copies || book.available_copies <= 0) {
            setError('Cannot reserve a book that is not available');
            return;
        }

        setReserving(true);
        setError(null);
        try {
            const copiesResponse = await bookService.getBookCopies(book.isbn);
            const copies = copiesResponse.data.results || copiesResponse.data || [];
            const availableCopy = copies.find(c => c.status === 'AVAILABLE');

            if (!availableCopy) {
                setError('No available copies found for this book');
                return;
            }

            await reservationService.createReservation(book.isbn);
            setSuccessMessage(`Successfully reserved "${book.title}"`);
            setShowModal(false);
            setSelectedBook(null);
            
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.response?.data?.detail || 'Reservation failed';
            setError(errorMsg);
            console.error('Reservation error:', err);
        } finally {
            setReserving(false);
        }
    };

    // Role check - students and teachers allowed
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    const userRole = user?.role?.toUpperCase();
    if (userRole !== 'STUDENT' && userRole !== 'TEACHER') {
        return <Navigate to="/" replace />;
    }

    return (
            <div>
                <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>
                    Book Catalog - Welcome, {user?.username || 'User'}
                </h1>

                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
                {successMessage && <AlertBox type="success" message={successMessage} onClose={() => setSuccessMessage('')} />}

                <div style={{ display: 'flex', gap: '24px', marginBottom: '24px' }}>
                    <div style={{ flex: 1 }}>
                        <SearchBar 
                            onSearch={setSearchTerm} 
                            placeholder="Search by title, author, or ISBN..." 
                        />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                    {loading ? (
                        <div style={{ gridColumn: '1 / -1' }}>
                            <LoadingSpinner />
                        </div>
                    ) : books.length > 0 ? (
                        books.map((book) => (
                            <BookCard
                                key={book.id || book.isbn}
                                book={book}
                                onSelect={(book, action) => {
                                    if (action === 'checkout') {
                                        handleCheckout(book);
                                    } else if (action === 'reserve') {
                                        handleReserve(book);
                                    }
                                }}
                            />
                        ))
                    ) : (
                        <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                            {searchTerm || selectedGenre ? 'No books match your search criteria' : 'No books found in catalog'}
                        </div>
                    )}
                </div>

                <Modal
                    isOpen={showModal}
                    title={selectedBook?.title}
                    onClose={() => {
                        setShowModal(false);
                        setSelectedBook(null);
                        setError(null);
                    }}
                    footer={
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <Button onClick={() => setShowModal(false)}>Cancel</Button>
                            {selectedBook?.available_copies > 0 && (
                                <>
                                    <Button 
                                        primary 
                                        disabled={checkingOut || reserving} 
                                        onClick={() => handleCheckout(selectedBook)}
                                    >
                                        {checkingOut ? 'Checking out...' : 'Checkout'}
                                    </Button>
                                    <Button 
                                        disabled={reserving || checkingOut} 
                                        onClick={() => handleReserve(selectedBook)}
                                        style={{ backgroundColor: '#6b7280' }}
                                    >
                                        {reserving ? 'Reserving...' : 'Reserve'}
                                    </Button>
                                </>
                            )}
                            {selectedBook?.available_copies === 0 && (
                                <Button disabled style={{ backgroundColor: '#9ca3af' }}>
                                    Not Available
                                </Button>
                            )}
                        </div>
                    }
                >
                    {selectedBook && (
                        <div>
                            <div style={{ 
                                backgroundColor: '#f3f4f6', 
                                height: '200px', 
                                borderRadius: '8px', 
                                marginBottom: '20px', 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'center', 
                                fontSize: '60px' 
                            }}>
                                <BookOpen size={72} color="#9ca3af" />
                            </div>
                            <div style={{ display: 'grid', gap: '12px' }}>
                                <p style={{ margin: 0 }}>
                                    <strong>Author:</strong> {selectedBook.author || 'Unknown'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>ISBN:</strong> {selectedBook.isbn || 'N/A'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>Publisher:</strong> {selectedBook.publisher || 'N/A'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>Published:</strong> {selectedBook.publication_date ? formatDate(selectedBook.publication_date) : 'N/A'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>Genre:</strong> {selectedBook.genre || 'N/A'}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>Category:</strong> {selectedBook.subject_category || 'N/A'}
                                </p>
                                {selectedBook.description && (
                                    <p style={{ margin: 0 }}>
                                        <strong>Description:</strong> {selectedBook.description}
                                    </p>
                                )}
                                <p style={{ 
                                    margin: 0, 
                                    color: selectedBook.available_copies > 0 ? '#10b981' : '#ef4444', 
                                    fontWeight: '600',
                                    fontSize: '16px'
                                }}>
                                    Available Copies: {selectedBook.available_copies || 0}
                                </p>
                            </div>
                        </div>
                    )}
                </Modal>
            </div>
    );
};

export const StudentLoans = () => {
    const { user, isAuthenticated } = useAuth();
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadLoans = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await loanService.getMyLoans();
            const loansData = response.data.results || response.data || [];
            setLoans(loansData);
        } catch (err) {
            setError('Failed to load loans: ' + (err.message || 'Unknown error'));
            console.error('Load loans error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            await loadLoans();
        };
        fetchData();
    }, [loadLoans]);

    // Role check
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    const userRole = user?.role?.toUpperCase();
    if (userRole !== 'STUDENT' && userRole !== 'TEACHER') {
        return <Navigate to="/" replace />;
    }

    return (
            <div>
                <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>My Loans</h1>

                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}

                {loading ? (
                    <LoadingSpinner />
                ) : loans.length > 0 ? (
                    <div style={{ display: 'grid', gap: '16px' }}>
                        {loans.map((loan) => (
                            <div
                                key={loan.id}
                                style={{
                                    backgroundColor: 'white',
                                    padding: '20px',
                                    borderRadius: '8px',
                                    border: `2px solid ${loan.is_overdue ? '#ef4444' : '#10b981'}`,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 4px 0', fontSize: '18px', fontWeight: '600' }}>
                                            {loan.book_title || loan.book?.title || 'Unknown Title'}
                                        </h3>
                                        <p style={{ margin: 0, fontSize: '14px', color: '#6b7280' }}>
                                            Loan ID: {loan.id}
                                        </p>
                                    </div>
                                    <span
                                        style={{
                                            backgroundColor: loan.is_overdue ? '#fecaca' : '#dcfce7',
                                            color: loan.is_overdue ? '#991b1b' : '#166534',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: '600',
                                        }}
                                    >
                                        {loan.is_overdue ? 'OVERDUE' : '✓ ACTIVE'}
                                    </span>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', fontSize: '14px' }}>
                                    <div>
                                        <p style={{ margin: 0, color: '#6b7280' }}>Issued</p>
                                        <p style={{ margin: '4px 0 0 0', fontWeight: '600' }}>
                                            {loan.issue_date ? formatDate(loan.issue_date) : 'N/A'}
                                        </p>
                                    </div>
                                    <div>
                                        <p style={{ margin: 0, color: '#6b7280' }}>Due</p>
                                        <p style={{ margin: '4px 0 0 0', fontWeight: '600', color: loan.is_overdue ? '#ef4444' : '#111' }}>
                                            {loan.due_date ? formatDate(loan.due_date) : 'N/A'}
                                            {loan.days_remaining !== undefined && ` (${loan.days_remaining} days remaining)`}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280', backgroundColor: 'white', borderRadius: '8px' }}>
                        <BookMarked size={48} color="#6366f1" style={{ marginBottom: '16px' }} />
                        <p style={{ margin: 0, fontSize: '16px' }}>You have no active loans</p>
                        <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Visit the catalog to borrow books</p>
                    </div>
                )}
            </div>
    );
};

export const StudentReservations = () => {
    const { user, isAuthenticated } = useAuth();
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cancelling, setCancelling] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const loadReservations = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await reservationService.getMyReservations();
            const reservationsData = response.data.results || response.data || [];
            setReservations(reservationsData);
        } catch (err) {
            setError('Failed to load reservations: ' + (err.message || 'Unknown error'));
            console.error('Load reservations error:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
       const fetchData = async () => {
            await loadReservations();
        };
        fetchData();
    }, [loadReservations]);

    // Role check
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    const userRole = user?.role?.toUpperCase();
    if (userRole !== 'STUDENT' && userRole !== 'TEACHER') {
        return <Navigate to="/" replace />;
    }

    const handleCancel = async (reservationId) => {
        setCancelling(reservationId);
        setError(null);
        try {
            await reservationService.cancelReservation(reservationId);
            setSuccessMsg('Reservation cancelled successfully.');
            loadReservations();
            setTimeout(() => setSuccessMsg(null), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to cancel reservation');
        } finally {
            setCancelling(null);
        }
    };

    return (
        <div>
            <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>My Reservations</h1>

            {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}
            {successMsg && <AlertBox type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />}

            {loading ? (
                <LoadingSpinner />
            ) : reservations.length > 0 ? (
                <div style={{ display: 'grid', gap: '16px' }}>
                    {reservations.map((res) => (
                        <div 
                            key={res.id} 
                            style={{ 
                                backgroundColor: 'white', 
                                padding: '20px', 
                                borderRadius: '8px', 
                                border: '1px solid #e5e7eb',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>
                                    {res.book_title || res.book?.title || 'Unknown Title'}
                                    </h3>
                                    <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#6b7280' }}>
                                    Status:
                                      <span style={{ fontWeight: '600', color: res.status === 'PENDING' ? '#f59e0b' : '#10b981' }}>
                                        {res.status || 'PENDING'}
                                      </span>
                                    </p>
                                    {res.queue_position && (
                                        <p style={{ margin: '0 0 4px 0', fontSize: '14px', color: '#6b7280' }}>
                                        Position in queue: <strong>#{res.queue_position}</strong>
                                        </p>
                                    )}
                                    <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af' }}>
                                    Reserved: {res.request_date ? formatDate(res.request_date) : 'N/A'}
                                    </p>
                                </div>

                                {res.status === 'PENDING' && (
                                    <button
                                        onClick={() => handleCancel(res.id)}
                                        disabled={cancelling === res.id}
                                        style={{
                                            backgroundColor: cancelling === res.id ? '#9ca3af' : '#ef4444',
                                            color: 'white',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '6px',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            cursor: cancelling === res.id ? 'not-allowed' : 'pointer',
                                            flexShrink: 0,
                                        }}
                                    >
                                        {cancelling === res.id ?  'Cancelling...' : 'Cancel'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280', backgroundColor: 'white', borderRadius: '8px' }}>
                    <Clock size={48} color="#f59e0b"  style={{ marginBottom: '16px' }} />
                    <p style={{ margin: 0, fontSize: '16px' }}>You have no reservations</p>
                    <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Reserve books from the catalog</p>
                </div>
            )}
        </div>
    );
};

export const StudentFines = () => {
    const { user, isAuthenticated } = useAuth();
    const [fines, setFines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [totalFines, setTotalFines] = useState(0);

    const loadFines = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fineService.getMyFines();
            const finesData = response.data.results || response.data || [];
            setFines(finesData);
            const total = finesData.reduce((sum, fine) => sum + parseFloat(fine.amount || 0), 0);
            setTotalFines(total);
        } catch (err) {
            setError('Failed to load fines: ' + (err.message || 'Unknown error'));
            console.error('Load fines error:', err);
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
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    
    const userRole = user?.role?.toUpperCase();
    if (userRole !== 'STUDENT' && userRole !== 'TEACHER') {
        return <Navigate to="/" replace />;
    }

    return (
        <div>
            <h1 style={{ margin: '0 0 24px 0', fontSize: '32px', fontWeight: 'bold', color: '#111827' }}>My Fines</h1>

                {error && <AlertBox type="error" message={error} onClose={() => setError(null)} />}

                <div style={{ 
                    backgroundColor: 'white', 
                    padding: '24px', 
                    borderRadius: '8px', 
                    marginBottom: '24px', 
                    textAlign: 'center',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#6b7280' }}>Total Outstanding Fines</p>
                    <p style={{ margin: 0, fontSize: '48px', fontWeight: 'bold', color: totalFines > 0 ? '#ef4444' : '#10b981' }}>
                        KES {totalFines.toFixed(2)}
                    </p>
                    {totalFines > 0 && (
                        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#6b7280' }}>
                            Please pay your fines to continue borrowing
                        </p>
                    )}
                </div>

                {loading ? (
                    <LoadingSpinner />
                ) : fines.length > 0 ? (
                    <div style={{ display: 'grid', gap: '16px' }}>
                        {fines.map((fine) => (
                            <div 
                                key={fine.id} 
                                style={{ 
                                    backgroundColor: 'white', 
                                    padding: '20px', 
                                    borderRadius: '8px', 
                                    border: `1px solid ${fine.is_paid ? '#10b981' : '#ef4444'}`,
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: '600' }}>
                                            {fine.book_title || fine.book?.title || 'Unknown Book'}
                                        </h3>
                                        <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>
                                            Loan ID: {fine.loan || fine.loan_id || 'N/A'}
                                        </p>
                                    </div>
                                    <span
                                        style={{
                                            backgroundColor: fine.is_paid ? '#dcfce7' : '#fecaca',
                                            color: fine.is_paid ? '#166534' : '#991b1b',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '12px',
                                            fontWeight: '600',
                                        }}
                                    >
                                        {fine.is_paid ? '✓ PAID' : 'UNPAID'}
                                    </span>
                                </div>
                                <div style={{ fontSize: '18px', fontWeight: '600', color: fine.is_paid ? '#10b981' : '#ef4444' }}>
                                    ${parseFloat(fine.amount || 0).toFixed(2)}
                                </div>
                                {fine.created_date && (
                                    <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#9ca3af' }}>
                                        Issued: {formatDate(fine.created_date)}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#6b7280', backgroundColor: 'white', borderRadius: '8px' }}>
                        <PartyPopper size={48} color="#10b981" style={{ marginBottom: '16px' }} />
                        <p style={{ margin: 0, fontSize: '16px' }}>You have no fines!</p>
                        <p style={{ margin: '8px 0 0 0', fontSize: '14px' }}>Keep up the good work returning books on time</p>
                    </div>
                )}
            </div>
    );
};