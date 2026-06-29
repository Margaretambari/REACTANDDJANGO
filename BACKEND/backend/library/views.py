from urllib import request

from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.utils import timezone
from django.db.models import Q, F, Count
from django.shortcuts import get_object_or_404
from django.core.files.storage import default_storage
from datetime import timedelta, date
import csv
import io

from .models import Book, BookCopy, Loan, Reservation, Fine, ActivityLog, Notification, FineConfiguration
from .serializers import (
    BookSerializer, BookCopySerializer, LoanSerializer,
    ReservationSerializer, FineSerializer, ActivityLogSerializer,
    NotificationSerializer, BookBulkImportSerializer, FineConfigurationSerializer
)
from .permissions import IsLibrarian, IsPatron, IsLibrarianOrReadOnly,  IsHeadLibrarian, IsLibrarianOrHead
from accounts.models import CustomUser
from accounts.models import Department

def sync_overdue_fines(user=None):
    
    queryset = Loan.objects.filter(status='ACTIVE')
    if user is not None:
        queryset = queryset.filter(patron=user)

    for loan in queryset:
        if not loan.is_overdue():
            continue
        new_amount = loan.calculate_fine_amount()
        fine, created = Fine.objects.get_or_create(
            loan=loan,
            defaults={'amount': new_amount}
        )
        if not created and not fine.is_paid and fine.amount != new_amount:
            fine.amount = new_amount
            fine.save()

def get_librarian_department(user):
    """Returns the department of a librarian, or None if head librarian."""
    if not hasattr(user, 'profile'):
        return None
    if user.profile.role != 'LIBRARIAN':
        return None
    return user.profile.department

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class BookViewSet(viewsets.ModelViewSet):
    """
    Viewset for managing books
    - GET: List and search books (all authenticated users)
    - POST: Create books (librarians only)
    - PATCH/DELETE: Update/Delete books (librarians only)
    """
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    pagination_class = StandardResultsSetPagination
    authentication_classes = [JWTAuthentication]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'author', 'isbn', 'subject_category']
    ordering_fields = ['title', 'author', 'publication_date']
    ordering = ['-created_at']
    lookup_field = 'isbn'

    def get_queryset(self):
        user = self.request.user
        
        # Head Librarian sees ALL books
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            return Book.objects.all()
        
        # Department Librarian sees ONLY their department's books
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            return Book.objects.filter(department=user.profile.department.code)
        
        # Regular users see all books
        return Book.objects.all()

    def perform_create(self, serializer):
        book = serializer.save()
        ActivityLog.objects.create(
            user=self.request.user,
            action='BOOK_ADDED',
            description=f"Book '{book.title}' by {book.author} added (ISBN: {book.isbn})"
    )
    def perform_create(self, serializer):
        user = self.request.user
        # If Department Librarian, auto-assign their department
        if user.profile.department is not None:
            serializer.save(department=user.profile.department.code)
        else:
            serializer.save()

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [IsLibrarian]
        else:
            permission_classes = [IsLibrarianOrReadOnly]
        return [permission() for permission in permission_classes]

    @action(detail=False, methods=['get'])
    def available_books(self, request):
        """Get only available books"""
        available_books = self.queryset.filter(bookcopy__status='AVAILABLE').distinct()
        serializer = self.get_serializer(available_books, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def copies(self, request, isbn=None):
        """Get all copies of a specific book"""
        book = self.get_object()
        copies = book.bookcopy_set.all()
        serializer = BookCopySerializer(copies, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def bulk_import(self, request):
        """Bulk import books from CSV file"""
        if not request.user.profile.role == 'LIBRARIAN':
            return Response(
                {'error': 'Only librarians can import books'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = BookBulkImportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        file = serializer.validated_data['file']
        decoded_file = file.read().decode('utf-8')
        io_string = io.StringIO(decoded_file)
        reader = csv.DictReader(io_string)

        created_count = 0
        errors = []

        for row_num, row in enumerate(reader, start=2):  # Start from 2 (header is row 1)
            try:
                book, created = Book.objects.get_or_create(
                    isbn=row.get('isbn'),
                    defaults={
                        'title': row.get('title'),
                        'author': row.get('author'),
                        'subject_category': row.get('subject_category'),
                        'publisher': row.get('publisher'),
                        'publication_date': row.get('publication_date'),
                        'genre': row.get('genre', 'OTHER'),
                        'description': row.get('description', ''),
                    }
                )
                if created:
                    created_count += 1
                    ActivityLog.objects.create(
                        user=request.user,
                        action='BOOK_ADDED',
                        description=f"Book '{book.title}' added via bulk import"
                    )
            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")

        return Response({
            'created': created_count,
            'errors': errors,
            'message': f'Successfully imported {created_count} books'
        }, status=status.HTTP_201_CREATED)


class BookCopyViewSet(viewsets.ModelViewSet):
    """Viewset for managing individual book copies"""
    queryset = BookCopy.objects.all()
    serializer_class = BookCopySerializer
    authentication_classes = [JWTAuthentication]

    def get_queryset(self):
        user = self.request.user
        
        # Head Librarian sees ALL copies
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            return BookCopy.objects.all()
        
        # Department Librarian sees ONLY their department's copies
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            return BookCopy.objects.filter(book__department=user.profile.department.code)
        
        return BookCopy.objects.all()
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [IsLibrarian]
        else:
            permission_classes = [IsLibrarianOrReadOnly]
        return [permission() for permission in permission_classes]

    @action(detail=False, methods=['get'])
    def available(self, request):
        """Get all available book copies"""
        available_copies = self.queryset.filter(status='AVAILABLE')
        serializer = self.get_serializer(available_copies, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def change_status(self, request, pk=None):
        """Change status of a book copy"""
        copy = self.get_object()
        new_status = request.data.get('status')

        if new_status not in dict(BookCopy.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )

        copy.status = new_status
        copy.save()
        return Response(self.get_serializer(copy).data)


class LoanViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Viewset for managing loans
    - GET: View loans
    - POST checkout/return: Custom actions for circulation
    """
    serializer_class = LoanSerializer
    authentication_classes = [JWTAuthentication]
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.OrderingFilter]
    ordering = ['-due_date']

    def get_queryset(self):
        user = self.request.user
        
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            return Loan.objects.all()
        
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            return Loan.objects.filter(
                patron__profile__department=user.profile.department
            )
        
        return Loan.objects.filter(patron=user)
    
    def get_permissions(self):
        if self.action in ['return_book']:
            return [IsLibrarianOrHead()]
        if self.action in ['checkout']:
            return [IsPatron()]
        
    
        if self.action in ['my_loans', 'list', 'retrieve']:
            return [IsAuthenticated()]

        if self.action == 'overdue':
            return [IsAuthenticated()]
        
        return [IsAuthenticated()]

    @action(detail=False, methods=['post'])
    def checkout(self, request):
        """
        Checkout a book
        POST data: { "book_copy_id": <id> }
        """
        if request.user.profile.role == 'LIBRARIAN':
            return Response(
                {'error': 'Librarians cannot checkout books'},
                status=status.HTTP_403_FORBIDDEN
            )

        book_copy_id = request.data.get('book_copy_id')
        if not book_copy_id:
            return Response(
                {'error': 'book_copy_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            copy = BookCopy.objects.get(id=book_copy_id)
        except BookCopy.DoesNotExist:
            return Response(
                {'error': 'Book copy not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if copy is available
        if copy.status != 'AVAILABLE':
            return Response(
                {'error': 'Book copy is not available'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check max books limit
        active_loans = Loan.objects.filter(patron=request.user, status='ACTIVE').count()
        max_books = request.user.profile.max_books

        if active_loans >= max_books:
            return Response(
                {'error': f'Cannot checkout more than {max_books} books'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user already has this book
        if Loan.objects.filter(patron=request.user, book_copy__book=copy.book, status='ACTIVE').exists():
            return Response(
                {'error': 'You already have this book checked out'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create loan
        loan_period = request.user.profile.get_loan_period()
        due_date = date.today() + timedelta(days=loan_period)

        loan = Loan.objects.create(
            patron=request.user,
            book_copy=copy,
            due_date=due_date,
            status='ACTIVE'
        )

        # Update book copy status
        copy.status = 'BORROWED'
        copy.save()

        # Log activity
        ActivityLog.objects.create(
            user=request.user,
            action='CHECKOUT',
            description=f"Checked out '{copy.book.title}' (Copy #{copy.copy_number})"
        )

        serializer = LoanSerializer(loan)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def return_book(self, request, pk=None):
        """
        Return a borrowed book
        Only librarians can process returns
        """
        if request.user.profile.role != 'LIBRARIAN':
            return Response(
                {'error': 'Only librarians can process returns'},
                status=status.HTTP_403_FORBIDDEN
            )

        loan = self.get_object()

        if loan.status == 'RETURNED':
            return Response(
                {'error': 'This loan has already been returned'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Set return date
        return_date = timezone.now().date()
        loan.return_date = return_date
        loan.status = 'RETURNED'
        loan.save()

        # Update book copy status
        copy = loan.book_copy
        copy.status = 'AVAILABLE'
        copy.save()

        # Calculate and create fine if overdue
        if loan.is_overdue():
            days_overdue = loan.days_overdue()
            fine_amount = loan.calculate_fine_amount()
            fine, created = Fine.objects.get_or_create(
                loan=loan,
                defaults={'amount': fine_amount}
            )
            if not created and not fine.is_paid:
                fine.amount = fine_amount
                fine.save()
            ActivityLog.objects.create(
                user=request.user,
                action='FINE_CREATED',
                description=f"Fine created for {loan.patron.email} - KES {fine_amount} ({days_overdue} days overdue)"
            )
        # Log activity
        ActivityLog.objects.create(
            user=request.user,
            action='RETURN',
            description=f"Processed return of '{copy.book.title}' by {loan.patron.email}"
        )

        serializer = LoanSerializer(loan)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_loans(self, request):
        """Get current user's active loans"""
        loans = self.get_queryset().filter(status='ACTIVE')
        serializer = self.get_serializer(loans, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def overdue(self, request):
        """Get overdue loans (librarians see all, patrons see their own)"""
        loans = self.get_queryset().filter(status='ACTIVE')
        overdue_loans = [loan for loan in loans if loan.is_overdue()]
        serializer = self.get_serializer(overdue_loans, many=True)
        return Response(serializer.data)


class ReservationViewSet(viewsets.ModelViewSet):
    """Viewset for managing book reservations"""
    serializer_class = ReservationSerializer
    authentication_classes = [JWTAuthentication]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        user = self.request.user
        
        # Head Librarian sees ALL reservations
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            return Reservation.objects.all()
        
        # Department Librarian sees ONLY reservations for books in their department
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            return Reservation.objects.filter(
                book__department=user.profile.department.code
            )
        
        # Regular users see only their own reservations
        return Reservation.objects.filter(patron=user)

    def get_permissions(self):
        if self.action in ['create', 'my_reservations', 'cancel']:
            return [IsPatron()]
        if self.action in ['fulfill']:
            return [IsLibrarianOrHead()]
        return [IsLibrarianOrHead()]

    def create(self, request, *args, **kwargs):
        """Create a reservation"""
        book_isbn = request.data.get('book')
        
        try:
            book = Book.objects.get(isbn=book_isbn)
        except Book.DoesNotExist:
            return Response(
                {'error': 'Book not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if user already has this book reserved
        if Reservation.objects.filter(patron=request.user, book=book, status='PENDING').exists():
            return Response(
                {'error': 'You already have a pending reservation for this book'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get current queue position
        queue_position = Reservation.objects.filter(book=book, status='PENDING').count() + 1

        reservation = Reservation.objects.create(
            patron=request.user,
            book=book,
            queue_position=queue_position
        )

        ActivityLog.objects.create(
            user=request.user,
            action='RESERVATION_CREATED',
            description=f"Reserved '{book.title}' (Position: {queue_position})"
        )

        serializer = self.get_serializer(reservation)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def my_reservations(self, request):
        """Get user's reservations"""
        reservations = self.get_queryset().filter(patron=request.user)
        serializer = self.get_serializer(reservations, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def fulfill(self, request, pk=None):
        """Fulfill a reservation (librarian only)"""
        if request.user.profile.role != 'LIBRARIAN':
            return Response(
                {'error': 'Only librarians can fulfill reservations'},
                status=status.HTTP_403_FORBIDDEN
            )

        reservation = self.get_object()
        reservation.status = 'FULFILLED'
        reservation.fulfilled_date = timezone.now().date()
        reservation.save()

        ActivityLog.objects.create(
            user=request.user,
            action='RESERVATION_FULFILLED',
            description=f"Fulfilled reservation for {reservation.patron.email} - '{reservation.book.title}'"
        )

        serializer = self.get_serializer(reservation)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        reservation = self.get_object()

        if reservation.patron != request.user:
            return Response(
                {'error': 'You can only cancel your own reservations'},
                status=status.HTTP_403_FORBIDDEN
            )

        if reservation.status != 'PENDING':
            return Response(
                {'error': 'Only pending reservations can be cancelled'},
                status=status.HTTP_400_BAD_REQUEST
            )

        reservation.status = 'CANCELLED'
        reservation.save()

        ActivityLog.objects.create(
            user=request.user,
            action='RESERVATION_CANCELLED',
            description=f"Cancelled reservation for '{reservation.book.title}'"
        )

        serializer = self.get_serializer(reservation)
        return Response(serializer.data)

class FineViewSet(viewsets.ReadOnlyModelViewSet):
    """Viewset for managing fines"""
    serializer_class = FineSerializer
    authentication_classes = [JWTAuthentication]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        user = self.request.user
        
        # Head Librarian sees ALL fines
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            sync_overdue_fines()
            return Fine.objects.all()
        
        # Department Librarian sees ONLY fines from users in their department
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            sync_overdue_fines()
            return Fine.objects.filter(
                loan__patron__profile__department=user.profile.department
            )
        
        # Regular users see only their own fines
        sync_overdue_fines(user=user)
        return Fine.objects.filter(loan__patron=user)
    
    def get_permissions(self):
        if self.action in ['pay']:
            return [IsPatron()]
        if self.action in ['generate_fines']:
            return [IsHeadLibrarian()]
        if self.action == 'my_fines':
            return [IsPatron()]
        
        if self.action in ['list', 'retrieve', 'outstanding']:
            return [IsAuthenticated()]
    
        return [IsAuthenticated()]
        
    def get_librarian_department(user):
    
        if user.profile.role != 'LIBRARIAN':
            return None
        return user.profile.department

    @action(detail=True, methods=['post'])
    def pay(self, request, pk=None):
        """Mark fine as paid"""
        fine = self.get_object()

        if fine.is_paid:
            return Response(
                {'error': 'This fine has already been paid'},
                status=status.HTTP_400_BAD_REQUEST
            )

        fine.is_paid = True
        fine.paid_date = timezone.now().date()
        fine.save()

        ActivityLog.objects.create(
            user=request.user,
            action='FINE_PAID',
            description=f"Fine of ${fine.amount} paid by {fine.loan.patron.email}"
        )

        serializer = self.get_serializer(fine)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def outstanding(self, request):
        """Get outstanding fines"""
        fines = self.get_queryset().filter(is_paid=False)
        serializer = self.get_serializer(fines, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_fines(self, request):
        """Get user's fines"""
        fines = Fine.objects.filter(loan__patron=request.user)
        serializer = self.get_serializer(fines, many=True)
        return Response(serializer.data)


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Viewset for activity logs (librarians only)"""
    queryset = ActivityLog.objects.all()
    serializer_class = ActivityLogSerializer
    authentication_classes = [JWTAuthentication]
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.OrderingFilter, filters.SearchFilter]
    search_fields = ['action', 'description']
    ordering = ['-timestamp']

    def get_queryset(self):
        user = self.request.user
        
        # Head Librarian sees ALL logs
        if user.profile.role == 'LIBRARIAN' and user.profile.department is None:
            return ActivityLog.objects.all()
        
        # Department Librarian sees ONLY logs from users in their department
        if user.profile.role == 'LIBRARIAN' and user.profile.department is not None:
            return ActivityLog.objects.filter(
                user__profile__department=user.profile.department
            )
        
        # Regular users see only their own logs
        return ActivityLog.objects.filter(user=user)
    
    def get_permissions(self):
        return [IsLibrarianOrHead()]

    @action(detail=False, methods=['get'])
    def by_user(self, request):
        """Get activities by specific user"""
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response(
                {'error': 'user_id parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        logs = self.queryset.filter(user__id=user_id)
        serializer = self.get_serializer(logs, many=True)
        return Response(serializer.data)

class FineConfigurationViewSet(viewsets.ViewSet):
    """Viewset for fine configuration (librarians only)"""
    authentication_classes = [JWTAuthentication]

    def get_permissions(self):
        return [IsHeadLibrarian()]

    @action(detail=False, methods=['get'], url_path='current')
    def current(self, request):
        """Get current fine configuration"""
        config = FineConfiguration.get_config()
        serializer = FineConfigurationSerializer(config)
        return Response(serializer.data)

    @action(detail=False, methods=['patch'], url_path='update')
    def update_config(self, request):
        """Update fine configuration"""
        config = FineConfiguration.get_config()
        serializer = FineConfigurationSerializer(config, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save(updated_by=request.user)
            ActivityLog.objects.create(
                user=request.user,
                action='FINE_UPDATED',
                description=f"Fine rates updated: KES {config.daily_rate}/day, {config.weekly_interest_rate}% weekly interest"
            )
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    """Viewset for notifications"""
    serializer_class = NotificationSerializer
    authentication_classes = [JWTAuthentication]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=False, methods=['get'])
    def unread(self, request):
        """Get unread notifications"""
        notifications = self.get_queryset().filter(is_read=False)
        serializer = self.get_serializer(notifications, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def mark_as_read(self, request, pk=None):
        """Mark notification as read"""
        notification = self.get_object()
        notification.is_read = True
        notification.save()
        return Response(self.get_serializer(notification).data)

    @action(detail=False, methods=['post'])
    def mark_all_as_read(self, request):
        """Mark all notifications as read"""
        self.get_queryset().update(is_read=True)
        return Response({'message': 'All notifications marked as read'})

class DepartmentViewSet(viewsets.ViewSet):
    authentication_classes = [JWTAuthentication]

    def list(self, request):
        departments = Department.objects.all()
        data = [{'code': d.code, 'name': d.name} for d in departments]
        return Response(data)

    def create(self, request):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
            return Response({'error': 'Only Library Admins can create departments.'}, status=status.HTTP_403_FORBIDDEN)
        code = request.data.get('code', '').strip().upper()
        name = request.data.get('name', '').strip()
        if not code or not name:
            return Response({'error': 'Code and name are required.'}, status=status.HTTP_400_BAD_REQUEST)
        if Department.objects.filter(code=code).exists():
            return Response({'error': f'Department with code {code} already exists.'}, status=status.HTTP_400_BAD_REQUEST)
        dept = Department.objects.create(code=code, name=name)
        return Response({'code': dept.code, 'name': dept.name}, status=status.HTTP_201_CREATED)

    def destroy(self, request, pk=None):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
            return Response({'error': 'Only Library Admins can delete departments.'}, status=status.HTTP_403_FORBIDDEN)
        try:
            dept = Department.objects.get(code=pk)
            dept.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except Department.DoesNotExist:
            return Response({'error': 'Department not found.'}, status=status.HTTP_404_NOT_FOUND)