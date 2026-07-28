from django.contrib import admin
from .models import Book, BookCopy, Loan, Reservation, Fine, ActivityLog, Notification
from .models import MpesaTransaction

@admin.register(MpesaTransaction)
class MpesaTransactionAdmin(admin.ModelAdmin):
    list_display = ['checkout_request_id', 'status', 'phone', 'amount', 'loan', 'created_at']
    list_filter = ['status']

@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'isbn', 'genre', 'total_copies', 'created_at']
    list_filter = ['genre', 'created_at', 'publication_date']
    search_fields = ['title', 'author', 'isbn', 'subject_category']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['-created_at']


@admin.register(BookCopy)
class BookCopyAdmin(admin.ModelAdmin):
    list_display = ['book', 'copy_number', 'status', 'shelf_location', 'acquisition_date']
    list_filter = ['status', 'acquisition_date']
    search_fields = ['book__title', 'shelf_location']
    readonly_fields = ['created_at', 'updated_at']
    ordering = ['book', 'copy_number']


@admin.register(Loan)
class LoanAdmin(admin.ModelAdmin):
    list_display = ['patron', 'book_copy', 'status', 'due_date', 'return_date']
    list_filter = ['status', 'issue_date', 'due_date']
    search_fields = ['patron__email', 'book_copy__book__title']
    readonly_fields = ['issue_date', 'created_at']
    ordering = ['-issue_date']


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ['patron', 'book', 'status', 'queue_position', 'request_date']
    list_filter = ['status', 'request_date']
    search_fields = ['patron__email', 'book__title']
    readonly_fields = ['request_date', 'created_at']
    ordering = ['queue_position', 'request_date']


@admin.register(Fine)
class FineAdmin(admin.ModelAdmin):
    list_display = ['loan', 'amount', 'is_paid', 'paid_date', 'created_at']
    list_filter = ['is_paid', 'created_at']
    search_fields = ['loan__patron__email', 'loan__book_copy__book__title']
    readonly_fields = ['created_at']
    ordering = ['-created_at']


@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'timestamp']
    list_filter = ['action', 'timestamp']
    search_fields = ['user__email', 'description', 'action']
    readonly_fields = ['timestamp', 'user', 'action', 'description']
    ordering = ['-timestamp']

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'notification_type', 'is_read', 'created_at']
    list_filter = ['notification_type', 'is_read', 'created_at']
    search_fields = ['user__email', 'title', 'message']
    readonly_fields = ['created_at']
    ordering = ['-created_at']
