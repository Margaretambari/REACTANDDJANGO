from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Book, BookCopy, Loan, Reservation, Fine
from datetime import timedelta
from django.utils import timezone

User = get_user_model()


class BookModelTest(TestCase):
    def setUp(self):
        self.book = Book.objects.create(
            isbn='9781234567890',
            title='Test Book',
            author='Test Author',
            subject_category='Fiction',
            publisher='Test Publisher',
            publication_date='2024-01-01',
            genre='FICTION'
        )

    def test_book_creation(self):
        self.assertEqual(self.book.title, 'Test Book')
        self.assertEqual(self.book.isbn, '9781234567890')

    def test_available_copies_count(self):
        copy = BookCopy.objects.create(
            book=self.book,
            copy_number=1,
            shelf_location='A1-1',
            acquisition_date='2024-01-01',
            status='AVAILABLE'
        )
        self.assertEqual(self.book.available_copies_count(), 1)


class BookCopyModelTest(TestCase):
    def setUp(self):
        self.book = Book.objects.create(
            isbn='9781234567890',
            title='Test Book',
            author='Test Author',
            subject_category='Fiction',
            publisher='Test Publisher',
            publication_date='2024-01-01',
            genre='FICTION'
        )
        self.copy = BookCopy.objects.create(
            book=self.book,
            copy_number=1,
            shelf_location='A1-1',
            acquisition_date='2024-01-01'
        )

    def test_copy_creation(self):
        self.assertEqual(self.copy.status, 'AVAILABLE')


class LoanModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email='test@example.com',
            username='testuser',
            password='testpass123'
        )
        self.book = Book.objects.create(
            isbn='9781234567890',
            title='Test Book',
            author='Test Author',
            subject_category='Fiction',
            publisher='Test Publisher',
            publication_date='2024-01-01',
            genre='FICTION'
        )
        self.copy = BookCopy.objects.create(
            book=self.book,
            copy_number=1,
            shelf_location='A1-1',
            acquisition_date='2024-01-01'
        )

    def test_loan_creation(self):
        loan = Loan.objects.create(
            patron=self.user,
            book_copy=self.copy,
            due_date=timezone.now().date() + timedelta(days=14)
        )
        self.assertEqual(loan.status, 'ACTIVE')
        self.assertFalse(loan.is_overdue())
