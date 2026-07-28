from django.db import migrations
from django.core.exceptions import FieldError, FieldDoesNotExist


def seed_roles_and_migrate_profiles(apps, schema_editor):
    Role = apps.get_model('accounts', 'Role')
    profile = apps.get_model('accounts', 'profile')

    student, _ = Role.objects.get_or_create(
        code='STUDENT',
        defaults=dict(
            name='Student', is_system=True,
            can_borrow_books=True, max_books=3, default_loan_days=14,
        )
    )
    teacher, _ = Role.objects.get_or_create(
        code='TEACHER',
        defaults=dict(
            name='Teacher', is_system=True,
            can_borrow_books=True, max_books=10, default_loan_days=21,
        )
    )
    librarian, _ = Role.objects.get_or_create(
        code='LIBRARIAN',
        defaults=dict(
            name='Librarian', is_system=True,
            can_manage_books=True, can_manage_users=True, can_manage_loans=True,
            can_manage_fines=True, can_view_reports=True, can_manage_departments=True,
            can_manage_settings=True, is_admin_level=True, max_books=999, default_loan_days=14,
        )
    )

    code_map = {'STUDENT': student, 'TEACHER': teacher, 'LIBRARIAN': librarian}

    try:
        profile._meta.get_field('role')
    except (FieldError, FieldDoesNotExist):
        return

    for p in profile.objects.all():
        try:
            old_code = profile.objects.filter(pk=p.pk).values_list('role', flat=True).first()
        except (FieldError, FieldDoesNotExist):
            return

        if old_code in code_map:
            p.role_fk = code_map[old_code]
            p.save()


def reverse_noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0001_initial'), 
    ]

    operations = [
        migrations.RunPython(seed_roles_and_migrate_profiles, reverse_noop),
    ]
