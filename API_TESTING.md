# 🧪 API Testing Guide & Examples

## Testing Tools
- **Postman**: Download from https://www.postman.com/downloads/
- **curl**: Command-line tool (included with most systems)
- **Thunder Client**: VS Code extension
- **REST Client**: VS Code extension

---

## Getting Started with Testing

### 1. Register a New User

**Endpoint**: `POST http://localhost:8000/api/auth/register/`

**Request Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "email": "newstudent@school.com",
  "username": "newstudent",
  "password1": "SecurePassword123!",
  "password2": "SecurePassword123!",
  "role": "STUDENT"
}
```

**Response**:
```json
{
  "user": {
    "id": 5,
    "email": "newstudent@school.com",
    "username": "newstudent",
    "role": "STUDENT"
  },
  "token": {
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

**Save tokens**:
```
ACCESS_TOKEN = <access_token_from_response>
REFRESH_TOKEN = <refresh_token_from_response>
```

---

### 2. Login with Existing User

**Endpoint**: `POST http://localhost:8000/api/auth/login/`

**Request Body**:
```json
{
  "email": "student1@school.com",
  "password": "TestPassword123!"
}
```

**Response**: Same as register

---

## 📚 Book Management Tests

### 3. Get All Books

**Endpoint**: `GET http://localhost:8000/api/library/books/`

**Headers**:
```
Authorization: Bearer <ACCESS_TOKEN>
```

**Query Parameters**:
```
?search=Harry              # Search by title, author, isbn
?genre=FICTION             # Filter by genre
?page=1                    # Pagination
?page_size=20              # Results per page
```

**Response**:
```json
{
  "count": 5,
  "next": null,
  "previous": null,
  "results": [
    {
      "isbn": "9780747532699",
      "title": "Harry Potter and the Philosopher's Stone",
      "author": "J.K. Rowling",
      "subject_category": "Fantasy",
      "publisher": "Bloomsbury",
      "publication_date": "1997-06-26",
      "genre": "FICTION",
      "description": "The first book in the Harry Potter series",
      "total_copies": 3,
      "available_copies": 2,
      "created_at": "2024-05-22T10:00:00Z",
      "updated_at": "2024-05-22T10:00:00Z"
    }
  ]
}
```

---

### 4. Get Book by ISBN

**Endpoint**: `GET http://localhost:8000/api/library/books/9780747532699/`

**Headers**:
```
Authorization: Bearer <ACCESS_TOKEN>
```

**Response**: Same as single book object above

---

### 5. Create New Book (Librarian Only)

**Endpoint**: `POST http://localhost:8000/api/library/books/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
Content-Type: application/json
```

**Request Body**:
```json
{
  "isbn": "9781234567890",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "subject_category": "Classic Literature",
  "publisher": "Scribner",
  "publication_date": "1925-04-10",
  "genre": "FICTION",
  "description": "A classic novel set in Jazz Age America",
  "total_copies": 5
}
```

**Response**: Created book object with 201 status

---

### 6. Get Available Books Only

**Endpoint**: `GET http://localhost:8000/api/library/books/available_books/`

**Headers**:
```
Authorization: Bearer <ACCESS_TOKEN>
```

---

## 📤 Loan Management Tests

### 7. Get My Active Loans

**Endpoint**: `GET http://localhost:8000/api/library/loans/my_loans/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
```

**Response**:
```json
[
  {
    "id": 1,
    "patron": 3,
    "patron_email": "student1@school.com",
    "book_copy": 1,
    "book_title": "Harry Potter and the Philosopher's Stone",
    "issue_date": "2024-05-20T14:30:00Z",
    "due_date": "2024-06-03",
    "return_date": null,
    "status": "ACTIVE",
    "is_overdue": false,
    "days_overdue": 0,
    "days_remaining": 12,
    "created_at": "2024-05-20T14:30:00Z"
  }
]
```

---

### 8. Checkout a Book

**Endpoint**: `POST http://localhost:8000/api/library/loans/checkout/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
Content-Type: application/json
```

**Request Body**:
```json
{
  "book_copy_id": 2
}
```

**Response** (201 Created):
```json
{
  "id": 2,
  "patron": 3,
  "patron_email": "student1@school.com",
  "book_copy": 2,
  "book_title": "1984",
  "issue_date": "2024-05-22T10:00:00Z",
  "due_date": "2024-06-05",
  "return_date": null,
  "status": "ACTIVE",
  "is_overdue": false,
  "days_overdue": 0,
  "days_remaining": 14,
  "created_at": "2024-05-22T10:00:00Z"
}
```

**Error Responses**:
```json
{
  "error": "Cannot checkout more than 3 books"
}
```

---

### 9. Return a Book (Librarian Only)

**Endpoint**: `POST http://localhost:8000/api/library/loans/1/return_book/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

**Response** (200 OK):
```json
{
  "id": 1,
  "patron_email": "student1@school.com",
  "book_title": "Harry Potter and the Philosopher's Stone",
  "issue_date": "2024-05-20T14:30:00Z",
  "due_date": "2024-06-03",
  "return_date": "2024-06-05",
  "status": "RETURNED",
  "is_overdue": true,
  "days_overdue": 2,
  "days_remaining": 0
}
```

---

### 10. Get Overdue Loans

**Endpoint**: `GET http://localhost:8000/api/library/loans/overdue/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

**Response**: Array of overdue loan objects

---

## 🔖 Reservation Tests

### 11. Create Reservation

**Endpoint**: `POST http://localhost:8000/api/library/reservations/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
Content-Type: application/json
```

**Request Body**:
```json
{
  "book": "9780451524935"
}
```

**Response** (201 Created):
```json
{
  "id": 1,
  "patron": 3,
  "patron_email": "student1@school.com",
  "book": "9780451524935",
  "book_title": "1984",
  "request_date": "2024-05-22T10:15:00Z",
  "fulfilled_date": null,
  "expiry_date": "2024-06-21",
  "status": "PENDING",
  "queue_position": 1,
  "is_expired": false,
  "created_at": "2024-05-22T10:15:00Z"
}
```

---

### 12. Get My Reservations

**Endpoint**: `GET http://localhost:8000/api/library/reservations/my_reservations/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
```

---

### 13. Fulfill Reservation (Librarian Only)

**Endpoint**: `POST http://localhost:8000/api/library/reservations/1/fulfill/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

**Response** (200 OK):
```json
{
  "id": 1,
  "patron": 3,
  "patron_email": "student1@school.com",
  "book": "9780451524935",
  "book_title": "1984",
  "request_date": "2024-05-22T10:15:00Z",
  "fulfilled_date": "2024-05-22T11:00:00Z",
  "expiry_date": "2024-06-21",
  "status": "FULFILLED",
  "queue_position": 1,
  "is_expired": false,
  "created_at": "2024-05-22T10:15:00Z"
}
```

---

## 💰 Fine Management Tests

### 14. Get My Fines

**Endpoint**: `GET http://localhost:8000/api/library/fines/my_fines/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
```

**Response**:
```json
[
  {
    "id": 1,
    "loan": 1,
    "patron_email": "student1@school.com",
    "book_title": "Harry Potter and the Philosopher's Stone",
    "amount": "10.00",
    "is_paid": false,
    "paid_date": null,
    "created_at": "2024-06-05T10:00:00Z"
  }
]
```

---

### 15. Pay a Fine

**Endpoint**: `POST http://localhost:8000/api/library/fines/1/pay/`

**Headers**:
```
Authorization: Bearer <STUDENT_TOKEN>
```

**Response** (200 OK):
```json
{
  "id": 1,
  "loan": 1,
  "patron_email": "student1@school.com",
  "book_title": "Harry Potter and the Philosopher's Stone",
  "amount": "10.00",
  "is_paid": true,
  "paid_date": "2024-06-05",
  "created_at": "2024-06-05T10:00:00Z"
}
```

---

### 16. Get Outstanding Fines

**Endpoint**: `GET http://localhost:8000/api/library/fines/outstanding/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

---

## 🔄 Token Refresh

### 17. Refresh Access Token

**Endpoint**: `POST http://localhost:8000/api/auth/token/refresh/`

**Headers**:
```
Content-Type: application/json
```

**Request Body**:
```json
{
  "refresh": "<REFRESH_TOKEN>"
}
```

**Response**:
```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

---

## 🧑‍💼 Admin/Librarian Only Tests

### 18. Get All Loans (Librarian)

**Endpoint**: `GET http://localhost:8000/api/library/loans/?page_size=50`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

**Response**: Paginated list of all loans in system

---

### 19. View Activity Logs

**Endpoint**: `GET http://localhost:8000/api/library/activity-logs/`

**Headers**:
```
Authorization: Bearer <LIBRARIAN_TOKEN>
```

**Query Parameters**:
```
?search=CHECKOUT        # Filter by action
?page=1
?page_size=20
```

**Response**:
```json
{
  "count": 25,
  "results": [
    {
      "id": 1,
      "user": 3,
      "user_email": "student1@school.com",
      "action": "CHECKOUT",
      "description": "Checked out 'Harry Potter and the Philosopher's Stone' (Copy #1)",
      "timestamp": "2024-05-22T10:00:00Z"
    }
  ]
}
```

---

## ⚠️ Error Handling

### Common Error Responses

**401 Unauthorized** - Invalid or expired token:
```json
{
  "detail": "Invalid token."
}
```

**403 Forbidden** - Permission denied:
```json
{
  "detail": "You do not have permission to perform this action."
}
```

**404 Not Found** - Resource not found:
```json
{
  "error": "Book copy not found"
}
```

**400 Bad Request** - Validation error:
```json
{
  "error": "Cannot checkout more than 3 books"
}
```

---

## 📋 Curl Examples

### Login with Curl
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"student1@school.com","password":"TestPassword123!"}'
```

### Get Books with Curl
```bash
curl -X GET "http://localhost:8000/api/library/books/?search=Harry" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

### Checkout Book with Curl
```bash
curl -X POST http://localhost:8000/api/library/loans/checkout/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"book_copy_id":1}'
```

---

## 🧪 Testing Workflow

### Complete User Journey Test

1. **Register**: `POST /auth/register/`
2. **Login**: `POST /auth/login/`
3. **Browse Books**: `GET /library/books/`
4. **View Book Details**: `GET /library/books/{isbn}/`
5. **Checkout Book**: `POST /library/loans/checkout/`
6. **View My Loans**: `GET /library/loans/my_loans/`
7. **Create Reservation**: `POST /library/reservations/`
8. **View Fines**: `GET /library/fines/my_fines/`

### Librarian Journey Test

1. **Login as Librarian**: `POST /auth/login/`
2. **View All Loans**: `GET /library/loans/`
3. **View Overdue**: `GET /library/loans/overdue/`
4. **Return Book**: `POST /library/loans/{id}/return_book/`
5. **View Fines**: `GET /library/fines/`
6. **View Activity**: `GET /library/activity-logs/`

---

**Ready to test! 🚀**
