import re
from .models import CustomUser, profile, Department
from rest_framework import serializers
from django.contrib.auth import authenticate

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ('id', 'name', 'code', 'loan_period_days')


class CustomUserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()
    department_code = serializers.SerializerMethodField()
    is_head_librarian = serializers.SerializerMethodField()
    loan_period_days = serializers.SerializerMethodField()
    max_books = serializers.SerializerMethodField()

    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'first_name', 'last_name',
                  'reg_number', 'role', 'department', 'department_name',
                  'department_code', 'is_head_librarian', 'loan_period_days', 'max_books')

    def get_role(self, obj):
        return obj.profile.role if hasattr(obj, 'profile') else None

    def get_department(self, obj):
        if hasattr(obj, 'profile') and obj.profile.department:
            return DepartmentSerializer(obj.profile.department).data
        return None

    def get_department_name(self, obj):
        if hasattr(obj, 'profile') and obj.profile.department:
            return obj.profile.department.name
        return None

    def get_department_code(self, obj):
        if hasattr(obj, 'profile') and obj.profile.department:
            return obj.profile.department.code
        return None

    def get_is_head_librarian(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.role == 'LIBRARIAN' and obj.profile.department is None
        return False

    def get_loan_period_days(self, obj):
        return obj.profile.get_loan_period() if hasattr(obj, 'profile') else 14

    def get_max_books(self, obj):
        return obj.profile.max_books if hasattr(obj, 'profile') else 3
class UserRegistrationSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)
    password1 = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=profile.ROLE_CHOICES, default='STUDENT')
    reg_number = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = CustomUser
        fields = ('id', 'first_name', 'last_name', 'email', 'username',
                  'password1', 'password2', 'role', 'reg_number')
        extra_kwargs = {
            'password1': {'write_only': True},
            'password2': {'write_only': True},
        }

    def validate_reg_number(self, value):
        if not value:
            return value
        # Check uniqueness manually so we can give a clear error message
        pattern = r'^(CS|LW|MD|BS|ED)/\d{3,6}/\d{2}$'
        if not re.match(pattern, value.upper()):
            raise serializers.ValidationError(
                "Invalid format. Use DEPT/NUMBER/YEAR — e.g. CS/00100/23. "
                "Allowed departments: CS, LW, MD, BS, ED."
            )
    
    # Check uniqueness
        if CustomUser.objects.filter(reg_number__iexact=value).exists():
            raise serializers.ValidationError(
                "A user with this registration number already exists."
            )
        return value.upper() 
    def validate(self, attrs):
        if attrs['password1'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords did not match."})
        password = attrs.get('password1', '')
        if len(password) < 8:
            raise serializers.ValidationError({"password": "Password must be at least 8 characters long."})

        # Students and teachers must provide a reg number
        role = attrs.get('role', 'STUDENT')
        reg_number = attrs.get('reg_number', '')
        if role in ('STUDENT', 'TEACHER') and not reg_number:
            raise serializers.ValidationError({"reg_number": "Registration number is required for students and teachers."})

        return attrs

    def create(self, validated_data):
        role = validated_data.pop('role', 'STUDENT')
        password = validated_data.pop('password1')
        validated_data.pop('password2')

        # Store empty reg_number as None so the unique constraint doesn't fire on multiple librarians
        reg_number = validated_data.get('reg_number', '') or None
        validated_data['reg_number'] = reg_number

        user = CustomUser.objects.create_user(password=password, **validated_data)

        # Auto-detect department from reg number
        dept = None
        if reg_number:
            dept = Department.detect_department(reg_number)

        profile.objects.update_or_create(
            user=user,
            defaults={'role': role, 'department': dept}
        )
        return user


class UserLoginSerializer(serializers.Serializer):
    reg_number = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        reg_number = data.get('reg_number', '').strip().upper()
        password = data.get('password', '')

        try:
            user_obj = CustomUser.objects.get(reg_number__iexact=reg_number)
        except CustomUser.DoesNotExist:
            raise serializers.ValidationError(
                {"detail": "Invalid registration number or password."}
            )

        user = authenticate(username=user_obj.email, password=password)
        if user and user.is_active:
            return user

        raise serializers.ValidationError(
            {"detail": "Invalid registration number or password."}
        )