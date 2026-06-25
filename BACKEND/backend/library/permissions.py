from rest_framework.permissions import BasePermission, IsAuthenticated


class IsLibrarian(IsAuthenticated):
    """Only librarians can access"""
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view) and
            request.user.profile.role == 'LIBRARIAN'
        )


class IsTeacher(IsAuthenticated):
    """Only teachers can access"""
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view) and
            request.user.profile.role == 'TEACHER'
        )


class IsStudent(IsAuthenticated):
    """Only students can access"""
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view) and
            request.user.profile.role == 'STUDENT'
        )


class IsPatron(IsAuthenticated):
    """Student or Teacher can access (as patron)"""
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view) and
            request.user.profile.role in ['STUDENT', 'TEACHER']
        )


class IsLibrarianOrReadOnly(IsAuthenticated):
    """Librarians can do everything, others can only read"""
    def has_permission(self, request, view):
        return super().has_permission(request, view)

    def has_object_permission(self, request, view, obj):
        if request.method in ['GET', 'HEAD', 'OPTIONS']:
            return True
        return request.user.profile.role == 'LIBRARIAN'


class IsHeadLibrarian(BasePermission):
    """Only Head Librarian (no department assigned) can access"""
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.profile.role == 'LIBRARIAN' and
            request.user.profile.department is None
        )

class IsDepartmentLibrarian(BasePermission):
    """Department Librarian (has department assigned)"""
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.profile.role == 'LIBRARIAN' and
            request.user.profile.department is not None
        )

class IsLibrarianOrHead(BasePermission):
    """Allows access to both Head and Department Librarians"""
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated and
            request.user.profile.role == 'LIBRARIAN'
        )

class IsHeadLibrarianOrReadOnly(BasePermission):
    """Head Librarian has full access, Department Librarians can only read"""
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.user.profile.role != 'LIBRARIAN':
            return False
        # Head Librarian (no department) can do everything
        if request.user.profile.department is None:
            return True
        # Department Librarian can only read (GET)
        return request.method in ['GET', 'HEAD', 'OPTIONS']