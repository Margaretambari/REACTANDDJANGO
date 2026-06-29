from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.core.validators import RegexValidator

class Department(models.Model):

    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, unique=True)
    loan_period_days = models.PositiveIntegerField(
        default=14,
        help_text="How many days students in this department can borrow a book"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        
        return f"{self.name} ({self.code})"

    @classmethod
    def detect_department(cls, reg_number):
        """
        Extract the department code from reg number format CS/00100/23
        and look up the matching Department row.
        """
        if not reg_number:
            return None
        parts = reg_number.upper().split('/')
        if len(parts) != 3:
            return None
        dept_code = parts[0]
        try:
            return cls.objects.get(code=dept_code)
        except cls.DoesNotExist:
            return None


class CustomUser(AbstractUser):
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    # reg_number is unique and required for students/teachers; librarians may leave it blank
    reg_number = models.CharField(max_length=30, unique=True, null=True, blank=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']

    def __str__(self):
        return f"{self.get_full_name()} ({self.email})"

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip()


class profile(models.Model):
    ROLE_CHOICES = [
        ('LIBRARIAN', 'Librarian'),
        ('TEACHER', 'Teacher'),
        ('STUDENT', 'Student'),
    ]

    user = models.OneToOneField('accounts.CustomUser', on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='STUDENT')
    department = models.ForeignKey(
        Department,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='students',
        help_text="Auto-assigned based on reg number for students"
    )
    # max_books is the same for all students regardless of department.
    # loan_period_days is department-specific (longer for dept students).
    max_books = models.PositiveIntegerField(default=3)
    must_change_password = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.email} ({self.role})"

    def get_loan_period(self):
        """
        Returns the loan period in days for this user.
        - If the user belongs to a department, use that department's loan_period_days.
        - Otherwise fall back to the system default (14 days).
        """
        if self.role in ('STUDENT', 'TEACHER'):
            return LoanPeriodConfig.get_days(self.role)
        return 14  

    def save(self, *args, **kwargs):
        if not self.pk:
            if self.role == 'TEACHER':
                self.max_books = 10
            elif self.role == 'LIBRARIAN':
                self.max_books = 999
            else:
                self.max_books = 3  # same limit for ALL students regardless of department
        super().save(*args, **kwargs)


@receiver(post_save, sender='accounts.CustomUser')
def create_custom_user_profile(sender, instance, created, **kwargs):
    if created:
        if not hasattr(instance, 'profile'):
            # Auto-detect department from reg number
            dept = None
            if instance.reg_number:
                dept = Department.detect_department(instance.reg_number)
            profile.objects.create(user=instance, department=dept)


class LoanPeriodConfig(models.Model):
    ROLE_CHOICES = [
        ('STUDENT', 'Student'),
        ('TEACHER', 'Teacher'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, unique=True)
    days = models.PositiveIntegerField(default=14)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Loan Period Config'

    def __str__(self):
        return f"{self.role}: {self.days} days"

    @classmethod
    def get_days(cls, role):
        obj, _ = cls.objects.get_or_create(role=role, defaults={'days': 14 if role == 'STUDENT' else 21})
        return obj.days