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
