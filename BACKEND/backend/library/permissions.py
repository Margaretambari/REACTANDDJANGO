from rest_framework.permissions import BasePermission, IsAuthenticated

def get_profile(user):
    return getattr(user, 'profile', None)


def get_role(user):
    p = get_profile(user)
    return getattr(p, 'role_fk', None) if p else None
class IsLibrarian(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        role = get_role(request.user)
        return bool(role and role.can_manage_books)


class IsTeacher(IsAuthenticated):
   def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        p = get_profile(request.user)
        return bool(p and p.role == 'TEACHER')


class IsStudent(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        p = get_profile(request.user)
        return bool(p and p.role == 'STUDENT')


class IsPatron(IsAuthenticated):
     def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        role = get_role(request.user)
        return bool(role and role.can_borrow_books)


class IsLibrarianOrReadOnly(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        role = get_role(request.user)
        return bool(role and role.can_manage_books)


class IsHeadLibrarian(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        role = get_role(request.user)
        return bool(role and role.is_admin_level)

class IsDepartmentLibrarian(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        p = get_profile(request.user)
        role = get_role(request.user)
        return bool(p and role and role.can_manage_books and p.department is not None)

class IsLibrarianOrHead(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        role = get_role(request.user)
        return bool(role and role.can_manage_loans)

class IsHeadLibrarianOrReadOnly(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        role = get_role(request.user)
        if not role:
            return False
        if role.is_admin_level:
            return True
        if role.can_manage_books:
            return request.method in ['GET', 'HEAD', 'OPTIONS']
        return False