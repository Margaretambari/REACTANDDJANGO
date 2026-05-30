# 📚 Library Management System - Setup & Deployment Guide

## System Overview

This is a full-stack Library Management System built with:
- **Backend**: Django 6.0.5 + Django REST Framework + JWT Authentication
- **Frontend**: React 19 + Vite + Axios
- **Database**: SQLite (development), easily scalable to PostgreSQL
- **Authentication**: JWT-based with token refresh
- **Roles**: LIBRARIAN, TEACHER, STUDENT

---

## BACKEND SETUP (Django)

### Step 1: Navigate to Backend Directory
```bash
cd BACKEND/backend
```

### Step 2: Create & Activate Virtual Environment (if not already done)
```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Activate (Mac/Linux)
source .venv/bin/activate
```

### Step 3: Install Dependencies
```bash
pip install -r requirements.txt
```

If `requirements.txt` doesn't exist, install manually:
```bash
pip install Django==6.0.5
pip install djangorestframework==3.14.0
pip install djangorestframework-simplejwt==5.3.2
pip install django-cors-headers==4.3.1
pip install python-decouple
```

### Step 4: Run Migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 5: Create Superuser (Admin Account)
```bash
python manage.py createsuperuser
# Email: admin@library.com
# Username: admin
# Password: <choose strong password>
```

### Step 6: Populate Sample Data
```bash
python manage.py populate_sample_data
```

This creates:
- 1 Librarian account (librarian@library.com)
- 1 Teacher account (teacher@school.com)
- 2 Student accounts (student1@school.com, student2@school.com)
- 5 Books with multiple copies each

Default password for all: `TestPassword123!`

### Step 7: Start Django Development Server
```bash
python manage.py runserver
```

Backend will be available at: `http://localhost:8000/`

---

## FRONTEND SETUP (React)

### Step 1: Navigate to Frontend Directory
```bash
cd FRONTEND/frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Update API URL (if needed)
Edit `src/services/apiClient.js` and ensure:
```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

### Step 4: Start Development Server
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173/` (or another port shown in console)

---

## TEST CREDENTIALS

### Librarian Account
```
Email: librarian@library.com
Password: TestPassword123!
Role: LIBRARIAN
```

### Teacher Account
```
Email: teacher@school.com
Password: TestPassword123!
Role: TEACHER
Max Books: 10
```

### Student Account
```
Email: student1@school.com
Password: TestPassword123!
Role: STUDENT
Max Books: 3
```

---

## API ENDPOINTS REFERENCE

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login user
- `POST /api/auth/logout/` - Logout user
- `GET /api/auth/user/` - Get current user info
- `POST /api/auth/token/refresh/` - Refresh access token

### Books
- `GET /api/library/books/` - List all books (with pagination, search, filter)
- `GET /api/library/books/{isbn}/` - Get book details
- `GET /api/library/books/available_books/` - List available books
- `POST /api/library/books/` - Create book (Librarian only)
- `PATCH /api/library/books/{isbn}/` - Update book (Librarian only)
- `DELETE /api/library/books/{isbn}/` - Delete book (Librarian only)
- `POST /api/library/books/bulk_import/` - Bulk import books from CSV (Librarian only)

### Book Copies
- `GET /api/library/book-copies/` - List all copies
- `GET /api/library/book-copies/available/` - List available copies
- `POST /api/library/book-copies/` - Create new copy (Librarian only)
- `PATCH /api/library/book-copies/{id}/change_status/` - Change copy status

### Loans
- `GET /api/library/loans/` - List loans (filtered by role)
- `GET /api/library/loans/my_loans/` - Get user's active loans
- `GET /api/library/loans/overdue/` - Get overdue loans
- `POST /api/library/loans/checkout/` - Checkout a book
- `POST /api/library/loans/{id}/return_book/` - Return a book (Librarian only)

### Reservations
- `GET /api/library/reservations/` - List reservations
- `GET /api/library/reservations/my_reservations/` - Get user's reservations
- `POST /api/library/reservations/` - Create reservation
- `DELETE /api/library/reservations/{id}/` - Cancel reservation
- `POST /api/library/reservations/{id}/fulfill/` - Fulfill reservation (Librarian only)

### Fines
- `GET /api/library/fines/` - List fines (filtered by role)
- `GET /api/library/fines/my_fines/` - Get user's fines
- `GET /api/library/fines/outstanding/` - Get unpaid fines
- `POST /api/library/fines/{id}/pay/` - Mark fine as paid

### Activity Logs
- `GET /api/library/activity-logs/` - List all activity logs (Librarian only)
- `GET /api/library/activity-logs/by_user/?user_id=<id>` - Get logs for specific user

### Notifications
- `GET /api/library/notifications/` - List user's notifications
- `GET /api/library/notifications/unread/` - Get unread notifications
- `POST /api/library/notifications/{id}/mark_as_read/` - Mark notification as read
- `POST /api/library/notifications/mark_all_as_read/` - Mark all notifications as read

---

## KEY FEATURES IMPLEMENTED

### ✅ Librarian Dashboard
- **Overview Cards**: Total books, available, active loans, overdue, reservations, outstanding fines
- **Inventory Management**: Search, filter, view all books with copy details
- **Loan Management**: View all loans, filter by status/overdue
- **Fine Management**: View fines, outstanding amounts
- **Activity Logging**: Audit trail of all system activities

### ✅ Student/Teacher Portal
- **Book Catalog**: Search, filter books by genre/title/author/ISBN
- **My Loans**: View active loans with due dates and overdue status
- **My Reservations**: View reservation queue positions
- **My Fines**: View outstanding fines
- **Checkout**: Borrow books (respecting max_books limit)

### ✅ Business Logic
- Role-based max book limits (Student: 3, Teacher: 10, Librarian: unlimited)
- Automatic fine calculation ($5/day for overdue books)
- Overdue detection and warnings
- Reservation waiting list with queue positions
- Book copy status tracking (AVAILABLE, BORROWED, RESERVED, LOST, DAMAGED)
- Activity logging for all operations

### ✅ Authentication & Security
- JWT token-based authentication
- Token refresh mechanism
- Role-based permissions
- CORS enabled for frontend integration
- Protected routes on frontend

---

## USAGE EXAMPLES

### Example 1: Librarian Creating a Book
```bash
curl -X POST http://localhost:8000/api/library/books/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "isbn": "9781234567890",
    "title": "New Book Title",
    "author": "Author Name",
    "subject_category": "Fiction",
    "publisher": "Publisher Name",
    "publication_date": "2024-01-01",
    "genre": "FICTION",
    "description": "Book description"
  }'
```

### Example 2: Student Checking Out a Book
```bash
curl -X POST http://localhost:8000/api/library/loans/checkout/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{"book_copy_id": 1}'
```

### Example 3: Librarian Processing Return
```bash
curl -X POST http://localhost:8000/api/library/loans/1/return_book/ \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json"
```

---

## FRONTEND COMPONENT STRUCTURE

```
src/
├── components/
│   ├── SharedComponents.jsx       (StatusBadge, BookCard, etc.)
│   ├── FormComponents.jsx         (Modal, FormField, etc.)
│   ├── Layout.jsx                 (Navbar, Sidebar, AppLayout)
│   └── ProtectedRoute.jsx         (Route protection)
├── pages/
│   ├── Student/
│   │   └── StudentPages.jsx       (Catalog, Loans, Reservations, Fines)
│   ├── Librarian/
│   │   └── LibrarianPages.jsx     (Dashboard, Inventory, Loans, Fines)
│   ├── Home.jsx
│   ├── login_new.jsx
│   └── Register_new.jsx
├── services/
│   ├── apiClient.js               (Axios setup)
│   └── libraryService.js          (All API calls)
├── hooks/
│   └── useAuth.js                 (Auth & API hooks)
└── utils/
    └── helpers.js                 (Utilities & helpers)
```

---

## DATABASE MODELS

### Book
- ISBN (Primary Key)
- Title, Author, Subject Category
- Publisher, Publication Date, Genre
- Description, Total Copies

### BookCopy
- ID (Primary Key)
- Foreign Key to Book
- Copy Number
- Status (AVAILABLE, BORROWED, RESERVED, LOST, DAMAGED)
- Shelf Location

### Loan
- ID (Primary Key)
- Foreign Keys to User & BookCopy
- Issue Date, Due Date, Return Date
- Status (ACTIVE, RETURNED, OVERDUE)

### Reservation
- ID (Primary Key)
- Foreign Keys to User & Book
- Request Date, Fulfilled Date, Expiry Date
- Status (PENDING, FULFILLED, EXPIRED, CANCELLED)
- Queue Position

### Fine
- ID (Primary Key)
- Foreign Key to Loan
- Amount, Is Paid, Paid Date

### ActivityLog
- ID (Primary Key)
- Foreign Key to User
- Action, Description, Timestamp

### Notification
- ID (Primary Key)
- Foreign Key to User
- Type, Title, Message, Is Read, Created At

---

## CUSTOMIZATION & EXTENSION

### Adding New Book Genres
Edit `library/models.py` > `Book.GENRE_CHOICES`

### Changing Fine Amount
Edit `library/views.py` > `LoanViewSet.return_book()` > `fine_amount = days_overdue * 5`

### Changing Loan Duration
Edit `library/views.py` > `LoanViewSet.checkout()` > Adjust `loan_duration`

### Changing Max Books by Role
Edit `accounts/models.py` > `profile.save()` method

---

## TROUBLESHOOTING

### CORS Error
Make sure `corsheaders` is in INSTALLED_APPS and CORS_ALLOWED_ORIGINS is configured in settings.py

### Token Not Working
Ensure tokens are stored in localStorage as `access_token` and `refresh_token`

### 404 on API Endpoints
Verify library app is in INSTALLED_APPS and URLs are included in main urls.py

### Port Already in Use
- Django: `python manage.py runserver 8001`
- React: `npm run dev -- --port 3000`

---

## PRODUCTION DEPLOYMENT

### Backend (Django)
1. Set `DEBUG = False`
2. Configure `ALLOWED_HOSTS`
3. Use production database (PostgreSQL recommended)
4. Use environment variables for secrets
5. Collect static files: `python manage.py collectstatic`
6. Use Gunicorn/uWSGI as WSGI server
7. Configure HTTPS/SSL

### Frontend (React)
1. Build: `npm run build`
2. Deploy build/ folder to hosting service
3. Configure API endpoint for production
4. Set up CDN for static assets

---

## NEXT STEPS

1. ✅ Basic setup complete
2. ✅ Sample data available
3. 🔄 Test all user journeys
4. 🔄 Add email notifications (if needed)
5. 🔄 Add barcode scanning (if needed)
6. 🔄 Add advanced reporting/analytics
7. 🔄 Deploy to production

---

## SUPPORT & RESOURCES

- Django Documentation: https://docs.djangoproject.com
- DRF Documentation: https://www.django-rest-framework.org
- React Documentation: https://react.dev
- Vite Documentation: https://vitejs.dev

---

**System Ready! 🚀**
