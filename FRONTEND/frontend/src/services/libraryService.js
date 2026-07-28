import apiClient from './apiClient';

export const authService = {
    register: (userData) => apiClient.post('/auth/register/', userData),
    login: (reg_number, password) => apiClient.post('/auth/login/', { reg_number, password }),
    logout: (refreshToken) => apiClient.post('/auth/logout/', { refresh: refreshToken }),
    getUserInfo: () => apiClient.get('/auth/user/'),
    refreshToken: (refreshToken) => apiClient.post('/auth/token/refresh/', { refresh: refreshToken }),
    changePassword: (data) => apiClient.post('/auth/change-password/', data),
};


export const bookService = {
    getAllBooks: (params = {}) => apiClient.get('/library/books/', { params }),
    getBook: (isbn) => apiClient.get(`/library/books/${isbn}/`),
    getAvailableBooks: () => apiClient.get('/library/books/available_books/'),
    getBookCopies: (isbn) => apiClient.get(`/library/books/${isbn}/copies/`),
    createBook: (bookData) => apiClient.post('/library/books/', bookData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    updateBook: (isbn, bookData) => apiClient.patch(`/library/books/${isbn}/`, bookData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    deleteBook: (isbn) => apiClient.delete(`/library/books/${isbn}/`),
    bulkImportBooks: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.post('/library/books/bulk_import/', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
};


export const bookCopyService = {
    getAllCopies: (params = {}) => apiClient.get('/library/book-copies/', { params }),
    getCopy: (id) => apiClient.get(`/library/book-copies/${id}/`),
    getAvailableCopies: () => apiClient.get('/library/book-copies/available/'),
    createCopy: (copyData) => apiClient.post('/library/book-copies/', copyData),
    updateCopy: (id, copyData) => apiClient.patch(`/library/book-copies/${id}/`, copyData),
    changeStatus: (id, status) => apiClient.patch(`/library/book-copies/${id}/change_status/`, { status }),
    deleteCopy: (id) => apiClient.delete(`/library/book-copies/${id}/`),
};


export const loanService = {
    getAllLoans: (params = {}) => apiClient.get('/library/loans/', { params }),
    getLoan: (id) => apiClient.get(`/library/loans/${id}/`),
    getMyLoans: () => apiClient.get('/library/loans/my_loans/'),
    getOverdueLoans: () => apiClient.get('/library/loans/overdue/'),
    checkout: (bookCopyId) => apiClient.post('/library/loans/checkout/', { book_copy_id: bookCopyId }),
    returnBook: (loanId) => apiClient.post(`/library/loans/${loanId}/return_book/`),
    initiateMpesaStk: (loanId, phone, amount) => apiClient.post('/library/mpesa/initiate/', { loan_id: loanId, phone, amount }),
    getMpesaStatus: (checkoutRequestId) => apiClient.get(`/library/mpesa/status/${checkoutRequestId}/`),
};


export const reservationService = {
    getAllReservations: (params = {}) => apiClient.get('/library/reservations/', { params }),
    getReservation: (id) => apiClient.get(`/library/reservations/${id}/`),
    getMyReservations: () => apiClient.get('/library/reservations/my_reservations/'),
    createReservation: (book) => apiClient.post('/library/reservations/', { book }),
    updateReservation: (id, data) => apiClient.patch(`/library/reservations/${id}/`, data),
    deleteReservation: (id) => apiClient.delete(`/library/reservations/${id}/`),
    fulfillReservation: (id) => apiClient.post(`/library/reservations/${id}/fulfill/`),
    cancelReservation: (id) => apiClient.post(`/library/reservations/${id}/cancel/`),
};


export const fineService = {
    getAllFines: (params = {}) => apiClient.get('/library/fines/', { params }),
    getFine: (id) => apiClient.get(`/library/fines/${id}/`),
    getMyFines: () => apiClient.get('/library/fines/my_fines/'),
    getOutstandingFines: () => apiClient.get('/library/fines/outstanding/'),
    payFine: (id) => apiClient.post(`/library/fines/${id}/pay/`),
};


export const activityLogService = {
    getAllLogs: (params = {}) => apiClient.get('/library/activity-logs/', { params }),
    getLogsByUser: (userId) => apiClient.get('/library/activity-logs/by_user/', { params: { user_id: userId } }),
};


export const notificationService = {
    getAllNotifications: (params = {}) => apiClient.get('/library/notifications/', { params }),
    getUnreadNotifications: () => apiClient.get('/library/notifications/unread/'),
    markAsRead: (id) => apiClient.post(`/library/notifications/${id}/mark_as_read/`),
    markAllAsRead: () => apiClient.post('/library/notifications/mark_all_as_read/'),
};

export const fineConfigService = {
    getConfig: () => apiClient.get('/library/fine-configurations/current/'),
    updateConfig: (data) => apiClient.patch('/library/fine-configurations/update/', data),
};

export const departmentService = {
    getAll: () => apiClient.get('/library/departments/'),
    create: (data) => apiClient.post('/library/departments/', data),
    delete: (code) => apiClient.delete(`/library/departments/${code}/`),
};


export const userManagementService = {
    getAllUsers: (params = {}) => apiClient.get('/users/', { params }),
    getLibrarians: () => apiClient.get('/users/librarians/'),
    getNonLibrarians: () => apiClient.get('/users/non_librarians/'),
    assignLibrarian: (userId, departmentCode) =>
        apiClient.post('/users/assign_librarian/', { user_id: userId, department_code: departmentCode }),
    createUser: (data) => apiClient.post('/users/create_user/', data),  
    editUser: (id, data) => apiClient.patch(`/users/${id}/edit_user/`, data),
    toggleActive: (id) => apiClient.patch(`/users/${id}/toggle_active/`),     
    getUserRecords: (userId) => apiClient.get('/users/user_records/', { params: { user_id: userId } }), 
    getUser: (id) => apiClient.get(`/users/${id}/`),
    assignTitle: (userId, titleId) => apiClient.patch(`/users/${userId}/assign_title/`, { custom_title_id: titleId }),
};

export const roleTitleService = {
    getAll: () => apiClient.get('/role-titles/'),
    create: (name) => apiClient.post('/role-titles/', { name }),
    delete: (id) => apiClient.delete(`/role-titles/${id}/`),
};

export const roleService = {
    getAll: () => apiClient.get('/roles/'),
    create: (data) => apiClient.post('/roles/', data),
    update: (id, data) => apiClient.patch(`/roles/${id}/`, data),
    delete: (id) => apiClient.delete(`/roles/${id}/`),
};