from rest_framework import serializers
from .models import Book, BookCopy, Loan, MpesaTransaction, Reservation, Fine, ActivityLog, Notification, FineConfiguration
from accounts.models import CustomUser


class BookSerializer(serializers.ModelSerializer):
    available_copies = serializers.SerializerMethodField()
    total_copies = serializers.SerializerMethodField()
    department_name = serializers.CharField(source='department.name', read_only=True, allow_null=True)

    class Meta:
        model = Book
        fields = [
            'isbn', 'title', 'author', 'subject_category', 'publisher',
            'publication_date', 'genre', 'description', 'total_copies',
            'available_copies', 'department_name', 'department', 'cover_image', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_available_copies(self, obj):
        return obj.available_copies_count()

    def get_total_copies(self, obj):
        return obj.bookcopy_set.count()


class BookCopySerializer(serializers.ModelSerializer):
    book = BookSerializer(read_only=True)
    book_isbn = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = BookCopy
        fields = [
            'id', 'book', 'book_isbn', 'copy_number', 'status',
            'shelf_location', 'acquisition_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']

    def validate_book_isbn(self, value):
        try:
            Book.objects.get(isbn=value)
        except Book.DoesNotExist:
            raise serializers.ValidationError("Book with this ISBN does not exist")
        return value

    def create(self, validated_data):
        isbn = validated_data.pop('book_isbn', None)
        if isbn:
            validated_data['book'] = Book.objects.get(isbn=isbn)
        book = validated_data['book']
        last = BookCopy.objects.filter(book=book).order_by('-copy_number').first()
        validated_data['copy_number'] = (last.copy_number + 1) if last else 1
        return super().create(validated_data)


class LoanSerializer(serializers.ModelSerializer):
    patron_email = serializers.CharField(source='patron.email', read_only=True)
    patron_username = serializers.CharField(source='patron.username', read_only=True)
    patron_full_name = serializers.SerializerMethodField()
    patron_reg_number = serializers.CharField(source='patron.reg_number', read_only=True, allow_null=True)
    book_title = serializers.CharField(source='book_copy.book.title', read_only=True)
    is_overdue = serializers.SerializerMethodField()
    fine_amount = serializers.SerializerMethodField()
    days_overdue = serializers.SerializerMethodField()
    days_remaining = serializers.SerializerMethodField()

    class Meta:
        model = Loan
        fields = [
            'id', 'patron', 'patron_email','patron_username', 'patron_full_name', 'patron_reg_number', 'book_copy', 'book_title',
            'issue_date', 'due_date', 'return_date', 'status',
            'is_overdue', 'fine_amount', 'days_overdue', 'days_remaining', 'created_at'
        ]
        read_only_fields = ['patron', 'issue_date', 'created_at', 'is_overdue', 'fine_amount', 'days_overdue', 'days_remaining']

    def get_is_overdue(self, obj):
        return obj.is_overdue()

    def get_fine_amount(self, obj):
        return obj.calculate_fine_amount() if obj.is_overdue() else 0

    def get_days_overdue(self, obj):
        return obj.days_overdue()

    def get_days_remaining(self, obj):
        return obj.days_remaining()
    
    def get_patron_full_name(self, obj):
        return obj.patron.get_full_name() or obj.patron.username

    def get_patron_reg_number(self, obj):
        return obj.patron.reg_number


class ReservationSerializer(serializers.ModelSerializer):
    patron_email = serializers.CharField(source='patron.email', read_only=True)
    patron_username = serializers.CharField(source='patron.username', read_only=True)
    book_title = serializers.CharField(source='book.title', read_only=True)
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = Reservation
        fields = [
            'id', 'patron', 'patron_email','patron_username', 'book', 'book_title',
            'request_date', 'fulfilled_date', 'expiry_date', 'status',
            'queue_position', 'is_expired', 'created_at'
        ]
        read_only_fields = ['patron', 'request_date', 'created_at', 'queue_position', 'is_expired']

    def get_is_expired(self, obj):
        return obj.is_expired()


class FineSerializer(serializers.ModelSerializer):
    patron_email = serializers.CharField(source='loan.patron.email', read_only=True)
    patron_username = serializers.CharField(source='loan.patron.username', read_only=True)
    book_title = serializers.CharField(source='loan.book_copy.book.title', read_only=True)

    class Meta:
        model = Fine
        fields = [
            'id', 'loan', 'patron_email', 'patron_username', 'book_title',
            'amount', 'is_paid', 'paid_date', 'created_at'
        ]
        read_only_fields = ['id', 'loan', 'created_at']


class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True, allow_null=True)
    user_username = serializers.CharField(source='user.username', read_only=True, allow_null=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_email','user_username', 'action', 'description', 'timestamp']
        read_only_fields = ['timestamp', 'user']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'message',
            'is_read', 'created_at'
        ]
        read_only_fields = ['user', 'created_at']


# Bulk Operation Serializers
class BookBulkImportSerializer(serializers.Serializer):
    """Serializer for bulk importing books from CSV"""
    file = serializers.FileField()

    def validate_file(self, value):
        if not value.name.endswith('.csv'):
            raise serializers.ValidationError("Only CSV files are allowed")
        return value
    
class FineConfigurationSerializer(serializers.ModelSerializer):
    updated_by_email = serializers.CharField(source='updated_by.email', read_only=True, allow_null=True)

    class Meta:
        model = FineConfiguration
        fields = ['id', 'flat_fee', 'daily_rate', 'weekly_interest_rate', 'updated_at', 'updated_by_email']
        read_only_fields = ['updated_at', 'updated_by_email']

class MpesaTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = MpesaTransaction
        fields = [
            'id', 'loan', 'fine', 'phone', 'amount', 'checkout_request_id',
            'status', 'mpesa_receipt_number', 'result_desc', 'created_at'
        ]
        read_only_fields = fields