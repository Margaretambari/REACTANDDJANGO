from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
from accounts.models import CustomUser
from datetime import timedelta


class Book(models.Model):
    """Main book catalog model"""
    GENRE_CHOICES = [
        ('FICTION', 'Fiction'),
        ('NON_FICTION', 'Non-Fiction'),
        ('SCIENCE', 'Science'),
        ('HISTORY', 'History'),
        ('BIOGRAPHY', 'Biography'),
        ('MYSTERY', 'Mystery'),
        ('REFERENCE', 'Reference'),
        ('EDUCATIONAL', 'Educational'),
        ('OTHER', 'Other'),
    ]
    
    isbn = models.CharField(max_length=20, unique=True, primary_key=True)
    title = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    subject_category = models.CharField(max_length=100)
    publisher = models.CharField(max_length=255)
    publication_date = models.DateField()
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES)
    description = models.TextField(blank=True, null=True)
    total_copies = models.PositiveIntegerField(default=1)
    department = models.ForeignKey(
        'accounts.Department',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='books',
        help_text="Department this book belongs to. Null means it belongs to all departments."
    )
    department = models.CharField(max_length=100, blank=True, null=True)
    cover_image = models.ImageField(upload_to='book_covers/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['title']),
            models.Index(fields=['author']),
            models.Index(fields=['isbn']),
        ]

    def __str__(self):
        return f"{self.title} - {self.author}"

    def available_copies_count(self):
        """Get count of available copies"""
        return self.bookcopy_set.filter(status='AVAILABLE').count()


class BookCopy(models.Model):
    """Individual copy of a book"""
    STATUS_CHOICES = [
        ('AVAILABLE', 'Available'),
        ('BORROWED', 'Borrowed'),
        ('RESERVED', 'Reserved'),
        ('LOST', 'Lost'),
        ('DAMAGED', 'Damaged'),
    ]
    
    book = models.ForeignKey(Book, on_delete=models.CASCADE)
    copy_number = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='AVAILABLE')
    shelf_location = models.CharField(max_length=50)  # Example: "A1-15" meaning Section A, Shelf 1, Position 15
    acquisition_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['book', 'copy_number']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['book', 'status']),
        ]

    def __str__(self):
        return f"{self.book.title} - Copy #{self.copy_number}"


class Loan(models.Model):
    """Represents a book loan transaction"""
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('RETURNED', 'Returned'),
        ('OVERDUE', 'Overdue'),
    ]
    
    patron = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='loans')
    book_copy = models.ForeignKey(BookCopy, on_delete=models.CASCADE, related_name='loans')
    issue_date = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField()
    return_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-issue_date']
        indexes = [
            models.Index(fields=['patron', 'status']),
            models.Index(fields=['status']),
            models.Index(fields=['due_date']),
        ]

    def __str__(self):
        return f"{self.patron.email} - {self.book_copy.book.title}"

    def is_overdue(self):
        """Check if loan is overdue"""
        if self.status == 'RETURNED':
            return False
        return timezone.now().date() > self.due_date

    def days_overdue(self):
        """Get number of days overdue"""
        if not self.is_overdue():
            return 0
        return (timezone.now().date() - self.due_date).days

    def days_remaining(self):
        """Get days remaining before due date"""
        if self.status == 'RETURNED':
            return 0
        remaining = (self.due_date - timezone.now().date()).days
        return max(0, remaining)
    
    def calculate_fine_amount(self):
        """Calculate what the fine should be based on current overdue days and config"""
        from .models import FineConfiguration
        days_overdue = self.days_overdue()
        if days_overdue <= 0:
            return 0

        config = FineConfiguration.get_config()
        flat_fee = float(config.flat_fee)
        daily_rate = float(config.daily_rate)
        weekly_interest = float(config.weekly_interest_rate) / 100

        if days_overdue <= 7:
            fine_amount = flat_fee
        else:
            fine_amount = flat_fee
            remaining_days = days_overdue - 7
            current_rate = daily_rate
            while remaining_days > 0:
                current_rate = current_rate * (1 + weekly_interest)
                days_this_week = min(7, remaining_days)
                fine_amount += days_this_week * current_rate
                remaining_days -= days_this_week

        return round(fine_amount, 2)


class Reservation(models.Model):
    """Book reservation waiting list"""
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('FULFILLED', 'Fulfilled'),
        ('EXPIRED', 'Expired'),
        ('CANCELLED', 'Cancelled'),
    ]
    
    patron = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='reservations')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='reservations')
    request_date = models.DateTimeField(auto_now_add=True)
    fulfilled_date = models.DateField(null=True, blank=True)
    expiry_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    queue_position = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['queue_position', 'request_date']
        unique_together = ['patron', 'book']
        indexes = [
            models.Index(fields=['patron', 'status']),
            models.Index(fields=['book', 'status']),
        ]

    def __str__(self):
        return f"{self.patron.email} - {self.book.title}"

    def is_expired(self):
        """Check if reservation has expired"""
        if self.expiry_date and timezone.now().date() > self.expiry_date:
            return True
        return False

    def save(self, *args, **kwargs):
        if self.status == 'PENDING' and not self.expiry_date:
            # Set expiry to 3 days from request
            self.expiry_date = timezone.now().date() + timedelta(days=3)
        super().save(*args, **kwargs)


class Fine(models.Model):
    """Late return fines"""
    loan = models.OneToOneField(Loan, on_delete=models.CASCADE, related_name='fine')
    amount = models.DecimalField(max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    is_paid = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    paid_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_paid']),
        ]

    def __str__(self):
        return f"Fine for {self.loan.patron.email} - ${self.amount}"


class ActivityLog(models.Model):
    """Activity logging for audit trail"""
    ACTION_CHOICES = [
        ('BOOK_ADDED', 'Book Added'),
        ('BOOK_UPDATED', 'Book Updated'),
        ('BOOK_DELETED', 'Book Deleted'),
        ('COPY_ADDED', 'Copy Added'),
        ('CHECKOUT', 'Checkout'),
        ('RETURN', 'Return'),
        ('RESERVATION_CREATED', 'Reservation Created'),
        ('RESERVATION_FULFILLED', 'Reservation Fulfilled'),
        ('RESERVATION_EXPIRED', 'Reservation Expired'),
        ('FINE_CREATED', 'Fine Created'),
        ('FINE_PAID', 'Fine Paid'),
        ('USER_CREATED', 'User Created'),
        ('USER_UPDATED', 'User Updated'),
        ('PASSWORD_CHANGED', 'Password Changed'),
        ('LOGIN', 'Login'),
        ('LOGOUT', 'Logout'),
    ]
    
    user = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True, related_name='activity_logs')
    action = models.CharField(max_length=50, choices=ACTION_CHOICES)
    description = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['action']),
            models.Index(fields=['user', '-timestamp']),
        ]

    def __str__(self):
        return f"{self.action} - {self.user.email if self.user else 'System'}"

class FineConfiguration(models.Model):
    """Librarian-configurable fine rates"""
    flat_fee = models.DecimalField(max_digits=10, decimal_places=2, default=200.00)
    
    daily_rate = models.DecimalField(
        max_digits=8, decimal_places=2, default=200.00,
        validators=[MinValueValidator(0)],
        help_text="KES charged per day overdue (first week)"
    )
    weekly_interest_rate = models.DecimalField(
        max_digits=5, decimal_places=2, default=10.00,
        validators=[MinValueValidator(0)],
        help_text="Percentage increase applied every 7 days after the first week"
    )
    updated_at = models.DateTimeField(auto_now=True)
    updated_by = models.ForeignKey(
        CustomUser, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='fine_configs'
    )

    class Meta:
        verbose_name = 'Fine Configuration'

    def __str__(self):
        return f"Fine Config: KES {self.daily_rate}/day, {self.weekly_interest_rate}% weekly increase"

    @classmethod
    def get_config(cls):
        """Always returns the single config row, creating it if needed"""
        config, _ = cls.objects.get_or_create(pk=1)
        return config
class Notification(models.Model):
    """Notification system (for future implementation)"""
    TYPE_CHOICES = [
        ('DUE_DATE', 'Due Date Reminder'),
        ('OVERDUE', 'Overdue Alert'),
        ('RESERVATION', 'Reservation Available'),
        ('FINE', 'Fine Created'),
        ('BOOK_AVAILABLE', 'Book Available'),
    ]
    
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=TYPE_CHOICES)
    title = models.CharField(max_length=255)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
        ]

    def __str__(self):
        return f"{self.notification_type} - {self.user.email}"

class MpesaTransaction(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('FAILED', 'Failed'),
        ('CANCELLED', 'Cancelled'),
    ]

    loan = models.ForeignKey('Loan', on_delete=models.CASCADE, related_name='mpesa_transactions')
    fine = models.ForeignKey('Fine', on_delete=models.CASCADE, related_name='mpesa_transactions', null=True, blank=True)
    phone = models.CharField(max_length=15)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    checkout_request_id = models.CharField(max_length=100, unique=True)
    merchant_request_id = models.CharField(max_length=100, blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    mpesa_receipt_number = models.CharField(max_length=50, blank=True, null=True)
    result_desc = models.CharField(max_length=255, blank=True, null=True)
    initiated_by = models.ForeignKey(CustomUser, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.checkout_request_id} - {self.status}"