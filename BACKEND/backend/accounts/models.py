from django.db import models
from django.contrib.auth.models import AbstractUser, Permission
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

class CustomRoleTitle(models.Model):
   
    name = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Role(models.Model):
    name = models.CharField(max_length=50, unique=True)
    description = models.TextField(blank=True)
    permissions = models.ManyToManyField(Permission, blank=True)
    code = models.CharField(max_length=20, unique=True, help_text="Internal code, e.g. STUDENT, TEACHER, LIBRARIAN, HOD")
    is_system = models.BooleanField(default=False, help_text="System roles (Student/Teacher/Librarian) cannot be deleted")

    # Permission flags
    can_manage_books = models.BooleanField(default=False)
    can_manage_users = models.BooleanField(default=False)
    can_manage_loans = models.BooleanField(default=False)
    can_manage_fines = models.BooleanField(default=False)
    can_view_reports = models.BooleanField(default=False)
    can_manage_departments = models.BooleanField(default=False)
    can_manage_settings = models.BooleanField(default=False)
    is_admin_level = models.BooleanField(default=False, help_text="Equivalent to Head Librarian / full admin access")
    can_borrow_books = models.BooleanField(default=False, help_text="Can this role borrow/reserve books as a patron")

    max_books = models.PositiveIntegerField(default=3)
    default_loan_days = models.PositiveIntegerField(default=14)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name
    
    def matches(self, code):
        return self.code == code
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
    role = models.ForeignKey(
        Role,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='users'
    )

    def has_permission(self, codename):
        """Check if user has a specific permission"""
        if not self.role:
            return False
        if self.is_superuser:
            return True
        return self.role.permissions.filter(codename=codename).exists()
    
    def has_any_permission(self, permission_codenames):
        """Check if user has any of the listed permissions"""
        if not self.role:
            return False
        if self.is_superuser:
            return True
        return self.role.permissions.filter(codename__in=permission_codenames).exists()

class profile(models.Model):
    ROLE_CHOICES = [
        ('LIBRARIAN', 'Librarian'),
        ('TEACHER', 'Teacher'),
        ('STUDENT', 'Student'),
    ]

    user = models.OneToOneField('accounts.CustomUser', on_delete=models.CASCADE)
    role_fk = models.ForeignKey(
        'accounts.Role', on_delete=models.PROTECT, null=True, blank=True, related_name='profiles'
    )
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
    custom_title = models.ForeignKey(
        CustomRoleTitle, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='users'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        role_name = self.role_fk.name if self.role_fk else 'No Role'
        return f"{self.user.email} ({role_name})"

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
        if not self.pk and self.role_fk:
            self.max_books = self.role_fk.max_books
        super().save(*args, **kwargs)

    @property
    def role(self):
        """Backward-compatible string accessor — returns the role's code (e.g. 'STUDENT')."""
        return self.role_fk.code if self.role_fk else None

    @role.setter
    def role(self, value):
        """Backward-compatible setter — accepts a code string and looks up the matching Role."""
        try:
            self.role_fk = Role.objects.get(code=value)
        except Role.DoesNotExist:
            pass

@receiver(post_save, sender='accounts.CustomUser')
def create_custom_user_profile(sender, instance, created, **kwargs):
    if created:
        if not hasattr(instance, 'profile'):
            # Auto-detect department from reg number
            dept = None
            if instance.reg_number:
                dept = Department.detect_department(instance.reg_number)
            default_role = Role.objects.filter(code='STUDENT').first()
            profile.objects.create(user=instance, department=dept, role_fk=default_role)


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