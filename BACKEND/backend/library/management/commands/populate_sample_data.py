from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from library.models import Book, BookCopy
from accounts.models import profile
from datetime import date

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate database with sample books and users'

    def handle(self, *args, **options):
        # Create sample users
        self.create_sample_users()
        self.create_sample_books()
        self.stdout.write(self.style.SUCCESS('Sample data created successfully'))

    def create_sample_users(self):
        roles = [
            ('librarian@library.com', 'librarian', 'LIBRARIAN'),
            ('teacher@school.com', 'teacher', 'TEACHER'),
            ('student1@school.com', 'student1', 'STUDENT'),
            ('student2@school.com', 'student2', 'STUDENT'),
        ]

        for email, username, role in roles:
            if not User.objects.filter(email=email).exists():
                user = User.objects.create_user(
                    email=email,
                    username=username,
                    password='TestPassword123!'
                )
                profile.objects.filter(user=user).update(role=role)
                self.stdout.write(f'Created user: {email} ({role})')

    def create_sample_books(self):
        books_data = [
            {
                'isbn': '9780747532699',
                'title': "Harry Potter and the Philosopher's Stone",
                'author': 'J.K. Rowling',
                'subject_category': 'Fantasy',
                'publisher': 'Bloomsbury',
                'publication_date': '1997-06-26',
                'genre': 'FICTION',
                'description': 'The first book in the Harry Potter series',
                'copies': 3
            },
            {
                'isbn': '9780451524935',
                'title': '1984',
                'author': 'George Orwell',
                'subject_category': 'Dystopian',
                'publisher': 'Signet Classics',
                'publication_date': '1949-06-08',
                'genre': 'FICTION',
                'description': 'A dystopian social science fiction novel',
                'copies': 2
            },
            {
                'isbn': '9780316769174',
                'title': 'The Catcher in the Rye',
                'author': 'J.D. Salinger',
                'subject_category': 'Fiction',
                'publisher': 'Little, Brown and Company',
                'publication_date': '1951-07-16',
                'genre': 'FICTION',
                'description': 'A novel about teenage rebellion',
                'copies': 2
            },
            {
                'isbn': '9780143039433',
                'title': 'A Brief History of Time',
                'author': 'Stephen Hawking',
                'subject_category': 'Science',
                'publisher': 'Bantam',
                'publication_date': '1988-04-01',
                'genre': 'NON_FICTION',
                'description': 'Exploring the universe from the Big Bang to Black Holes',
                'copies': 2
            },
            {
                'isbn': '9780684801221',
                'title': 'The Old Man and the Sea',
                'author': 'Ernest Hemingway',
                'subject_category': 'Fiction',
                'publisher': 'Charles Scribner\'s Sons',
                'publication_date': '1952-09-01',
                'genre': 'FICTION',
                'description': 'An epic tale of man vs. nature',
                'copies': 3
            },
        ]

        for book_data in books_data:
            if not Book.objects.filter(isbn=book_data['isbn']).exists():
                copies = book_data.pop('copies')
                book = Book.objects.create(**book_data)
                
                # Create book copies
                for i in range(1, copies + 1):
                    BookCopy.objects.create(
                        book=book,
                        copy_number=i,
                        shelf_location=f'A{i}-{i*5}',
                        acquisition_date=date.today(),
                        status='AVAILABLE'
                    )
                
                self.stdout.write(f'Created book: {book.title} ({copies} copies)')
