from django.contrib import admin
from.forms import CustomUserCreationForm, CustomUserChangeForm
from django.contrib.auth.admin import UserAdmin
from .models import Role, Department, profile, CustomUser


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'is_system', 'is_admin_level', 'can_manage_books', 'can_manage_users', 'can_borrow_books')
    list_filter = ('is_system', 'is_admin_level')
    search_fields = ('name', 'code')
    fieldsets = (
        (None, {'fields': ('name', 'code', 'is_system')}),
        ('Permissions', {
            'fields': (
                'can_manage_books', 'can_manage_users', 'can_manage_loans',
                'can_manage_fines', 'can_view_reports', 'can_manage_departments',
                'can_manage_settings', 'is_admin_level', 'can_borrow_books',
            )
        }),
        ('Defaults', {'fields': ('max_books', 'default_loan_days')}),
    )

    def has_delete_permission(self, request, obj=None):
        if obj and obj.is_system:
            return False
        return super().has_delete_permission(request, obj)


@admin.register(profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role_fk', 'department', 'max_books')
    list_filter = ('role_fk', 'department')
    search_fields = ('user__email', 'user__username')


admin.site.register(Department)

@admin.register(CustomUser)
class customuserAdmin(UserAdmin):
    add_form = CustomUserCreationForm
    form = CustomUserChangeForm
    model = CustomUser
    

