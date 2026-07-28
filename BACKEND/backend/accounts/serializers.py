import re
from .models import CustomRoleTitle, CustomUser, Role, profile, Department
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.models import Permission
from django.contrib.auth.password_validation import validate_password

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ('id', 'name', 'code', 'loan_period_days')

class CustomRoleTitleSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomRoleTitle
        fields = ('id', 'name')

class PermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Permission
        fields = ['id', 'name', 'codename', 'content_type']


class CustomUserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    department = serializers.SerializerMethodField()
    department_name = serializers.SerializerMethodField()
    department_code = serializers.SerializerMethodField()
    is_head_librarian = serializers.SerializerMethodField()
    loan_period_days = serializers.SerializerMethodField()
    max_books = serializers.SerializerMethodField()
    must_change_password = serializers.SerializerMethodField()
    is_active = serializers.BooleanField(read_only=True)
    custom_title = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    class Meta:
        model = CustomUser
        fields = ('id', 'email', 'username', 'first_name', 'last_name',
                  'reg_number', 'role', 'department', 'department_name',
                  'department_code', 'is_head_librarian', 'loan_period_days', 'max_books', 
                  'must_change_password', 'is_active', 'custom_title', 'permissions')

    def get_role(self, obj):
        if hasattr(obj, 'profile') and obj.profile.role:
            return obj.profile.role
        if hasattr(obj, 'role') and obj.role:
            return obj.role.code if hasattr(obj.role, 'code') else str(obj.role)
        return None
    
    def get_custom_title(self, obj):
        if hasattr(obj, 'profile') and obj.profile.custom_title:
            return obj.profile.custom_title.name
        return None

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
    
    def get_must_change_password(self, obj):
        return obj.profile.must_change_password if hasattr(obj, 'profile') else False

    

    def get_permissions(self, obj):
        role = None
        if hasattr(obj, 'profile') and obj.profile.role_fk:
            role = obj.profile.role_fk
        elif hasattr(obj, 'role') and obj.role:
            role = obj.role
        if not role:
            return {}
        return {
            'can_manage_books': role.can_manage_books,
            'can_manage_users': role.can_manage_users,
            'can_manage_loans': role.can_manage_loans,
            'can_manage_fines': role.can_manage_fines,
            'can_view_reports': role.can_view_reports,
            'can_manage_departments': role.can_manage_departments,
            'can_manage_settings': role.can_manage_settings,
            'is_admin_level': role.is_admin_level,
            'can_borrow_books': role.can_borrow_books,
        }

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
        role = attrs.get('role', 'STUDENT')
        reg_number = attrs.get('reg_number', '')
        if role in ('STUDENT', 'TEACHER') and not reg_number:
            raise serializers.ValidationError({"reg_number": "Registration number is required for students and teachers."})
        return attrs

    def create(self, validated_data):
        role = validated_data.pop('role', 'STUDENT')
        password = validated_data.pop('password1')
        validated_data.pop('password2')
        reg_number = validated_data.get('reg_number', '') or None
        validated_data['reg_number'] = reg_number
        user = CustomUser.objects.create_user(password=password, **validated_data)
        dept = None
        if reg_number:
            dept = Department.detect_department(reg_number)

        from accounts.models import Role as RoleModel
        role_obj = RoleModel.objects.filter(code=role).first()
        profile.objects.update_or_create(
            user=user,
            defaults={'role_fk': role_obj, 'department': dept}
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
    
class AdminCreateUserSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(required=True)
    last_name = serializers.CharField(required=True)
    role = serializers.ChoiceField(choices=profile.ROLE_CHOICES)
    department_code = serializers.CharField(required=False, allow_blank=True, default='')
    reg_number = serializers.CharField(required=False, allow_blank=True, default='')
    custom_title_id = serializers.IntegerField(required=False, allow_null=True)
    class Meta:
        model = CustomUser
        fields = ('first_name', 'last_name', 'email', 'username', 'reg_number', 'role', 'department_code', 'custom_title_id')

    def validate_reg_number(self, value):
        if not value:
            return value
        if CustomUser.objects.filter(reg_number__iexact=value).exists():
            raise serializers.ValidationError("A user with this registration number already exists.")
        return value.upper()
    
    def validate(self, attrs):
        role = attrs.get('role', 'STUDENT')
        reg_number = attrs.get('reg_number', '')
        if role in ('STUDENT', 'TEACHER') and not reg_number:
            raise serializers.ValidationError({"reg_number": "Registration number is required for students and teachers."})
        return attrs

    def create(self, validated_data):
        role = validated_data.pop('role', 'STUDENT')
        department_code = validated_data.pop('department_code', '') or ''
        reg_number = validated_data.get('reg_number', '') or None
        validated_data['reg_number'] = reg_number

        # Generate default password
        dept_code = department_code.lower() if department_code else 'lib'
        if role == 'LIBRARIAN':
            default_password = f"lib123"
        elif role == 'TEACHER':
            default_password = f"{dept_code}12345"
        else:
            default_password = f"{dept_code}123"

        user = CustomUser.objects.create_user(password=default_password, **validated_data)

        dept = None
        if department_code:
            try:
                dept = Department.objects.get(code=department_code.upper())
            except Department.DoesNotExist:
                pass
        elif reg_number:
            dept = Department.detect_department(reg_number)

        from accounts.models import Role as RoleModel
        role_obj = RoleModel.objects.filter(code=role).first()
        profile.objects.update_or_create(
            user=user,
            defaults={'role_fk': role_obj, 'department': dept, 'must_change_password': True}
        )

        # Update custom title if provided
        title_id = self.initial_data.get('custom_title_id')
        if title_id:
            try:
                user.profile.custom_title = CustomRoleTitle.objects.get(id=title_id)
                user.profile.save()
            except CustomRoleTitle.DoesNotExist:
                pass

        return user, default_password


class ChangePasswordSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        pw = attrs['new_password']
        if len(pw) < 8:
            raise serializers.ValidationError({"new_password": "Password must be at least 8 characters."})
        if not re.search(r'[A-Z]', pw):
            raise serializers.ValidationError({"new_password": "Password must contain at least one uppercase letter."})
        if not re.search(r'[0-9]', pw):
            raise serializers.ValidationError({"new_password": "Password must contain at least one number."})
        return attrs
    
class RoleSerializer(serializers.ModelSerializer):
    permissions = PermissionSerializer(many=True, read_only=True)
    permission_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        write_only=True,
        queryset=Permission.objects.all(),
        source='permissions',
        required=False
    )
    user_count = serializers.SerializerMethodField()

    class Meta:
        model = Role
        fields = (
            'id', 'name', 'code', 'is_system', 'is_admin_level',
            'can_manage_books', 'can_manage_users', 'can_manage_loans',
            'can_manage_fines', 'can_view_reports', 'can_manage_departments',
            'can_manage_settings', 'can_borrow_books',
            'max_books', 'default_loan_days', 'permissions', 'permission_ids', 'user_count'
        )

    def get_user_count(self, obj):
        try:
            return obj.profiles.count()
        except Exception:
            return 0  
    
class UserManagementSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, validators=[validate_password])
    
    class Meta:
        model = CustomUser
        fields = [
            'username', 'email', 'password', 'first_name', 'last_name',
            'role', 'custom_title', 'department', 'max_books', 'is_active'
        ]
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = CustomUser(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user