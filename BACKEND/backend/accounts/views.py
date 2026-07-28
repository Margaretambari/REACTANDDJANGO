from django.db.models import Q
from rest_framework.generics import GenericAPIView, RetrieveAPIView, ListAPIView
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.viewsets import ModelViewSet
from rest_framework import status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.views import APIView
from .models import CustomRoleTitle
from .serializers import CustomRoleTitleSerializer
from .serializers import RoleSerializer
from accounts.models import Role as RoleModel

from .models import CustomUser, Department, profile, Role
from .serializers import (
    CustomUserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    DepartmentSerializer, AdminCreateUserSerializer, ChangePasswordSerializer,
    UserManagementSerializer
)


def _log(user, action, description):
    """Helper to create activity logs without circular imports."""
    try:
        from library.models import ActivityLog
        ActivityLog.objects.create(user=user, action=action, description=description)
    except Exception:
        pass
def has_permission(user, codename):
    """Check if user has a specific permission"""
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    if not user.role:
        return False
    return user.role.permissions.filter(codename=codename).exists()

def has_any_permission(user, permission_codenames):
    """Check if user has any of the listed permissions"""
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    if not user.role:
        return False
    return user.role.permissions.filter(codename__in=permission_codenames).exists()

class UserViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    serializer_class = CustomUserSerializer
    queryset = CustomUser.objects.all()

    # ── existing: assign_librarian
    @action(detail=False, methods=['post'])
    def assign_librarian(self, request):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can assign roles.'}, status=403)
        user_id = request.data.get('user_id')
        department_code = request.data.get('department_code')
        role = request.data.get('role', 'LIBRARIAN')
        if not user_id or not department_code:
            return Response({'error': 'user_id and department_code are required.'}, status=400)
        try:
            u = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        try:
            dept = Department.objects.get(code=department_code)
        except Department.DoesNotExist:
            return Response({'error': f'Department {department_code} not found.'}, status=404)
        
        from accounts.models import Role as RoleModel
        role_obj = RoleModel.objects.filter(code=role).first()
        if role_obj:
            u.profile.role_fk = role_obj
        u.profile.department = dept
        u.profile.save()
        return Response({'message': f'{u.email} assigned as {role} for {dept.name}.', 'user': CustomUserSerializer(u).data})

    @action(detail=False, methods=['get'])
    def librarians(self, request):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin.'}, status=403)
        qs = CustomUser.objects.filter(profile__role_fk__code='LIBRARIAN')
        return Response(self.get_serializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def non_librarians(self, request):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin.'}, status=403)
        qs = CustomUser.objects.exclude(profile__role_fk__code='LIBRARIAN')
        return Response(self.get_serializer(qs, many=True).data)

    @action(detail=False, methods=['post'])
    def create_user(self, request):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can create users.'}, status=403)
        serializer = AdminCreateUserSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, default_password = serializer.save()
        _log(request.user, 'USER_CREATED', f'User {user.email} ({user.profile.role}) created by admin.')
        return Response({
            'user': CustomUserSerializer(user).data,
            'default_password': default_password,
            'message': f'User created. Default password: {default_password}'
        }, status=201)

    @action(detail=True, methods=['patch'])
    def edit_user(self, request, pk=None):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can edit users.'}, status=403)
        try:
            u = CustomUser.objects.get(pk=pk)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        for field in ['first_name', 'last_name', 'email', 'username']:
            if field in request.data:
                setattr(u, field, request.data[field])
        u.save()
        prof = u.profile
        if 'role' in request.data:
            from accounts.models import Role as RoleModel
            role_obj = RoleModel.objects.filter(code=request.data['role']).first()
            if role_obj:
                prof.role_fk = role_obj

        if 'department_code' in request.data:
            code = request.data['department_code']
            if code:
                try:
                    prof.department = Department.objects.get(code=code)
                except Department.DoesNotExist:
                    pass
            else:
                prof.department = None
        prof.save()
        _log(request.user, 'USER_UPDATED', f'User {u.email} updated by admin.')
        return Response(CustomUserSerializer(u).data)

    @action(detail=True, methods=['patch'])
    def toggle_active(self, request, pk=None):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can do this.'}, status=403)
        try:
            u = CustomUser.objects.get(pk=pk)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        u.is_active = not u.is_active
        u.save()
        verb = 'activated' if u.is_active else 'deactivated'
        _log(request.user, 'USER_UPDATED', f'User {u.email} was {verb} by admin.')
        return Response({'is_active': u.is_active, 'message': f'User {verb}.'})

    @action(detail=True, methods=['patch'])
    def assign_title(self, request, pk=None):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can assign titles.'}, status=403)
        try:
            u = CustomUser.objects.get(pk=pk)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        title_id = request.data.get('custom_title_id')
        if title_id:
            try:
                u.profile.custom_title = CustomRoleTitle.objects.get(id=title_id)
            except CustomRoleTitle.DoesNotExist:
                return Response({'error': 'Title not found.'}, status=404)
        else:
            u.profile.custom_title = None
        u.profile.save()
        _log(request.user, 'USER_UPDATED', f'Title updated for {u.email}.')
        return Response(CustomUserSerializer(u).data)

    @action(detail=False, methods=['get'])
    def user_records(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'user_id required.'}, status=400)
        try:
            target = CustomUser.objects.get(pk=user_id)
        except CustomUser.DoesNotExist:
            return Response({'error': 'User not found.'}, status=404)
        from library.models import Loan, Reservation, Fine
        from library.serializers import LoanSerializer, ReservationSerializer, FineSerializer
        loans = Loan.objects.filter(patron=target)
        reservations = Reservation.objects.filter(patron=target)
        fines = Fine.objects.filter(loan__patron=target)
        return Response({
            'user': CustomUserSerializer(target).data,
            'loans': LoanSerializer(loans, many=True).data,
            'reservations': ReservationSerializer(reservations, many=True).data,
            'fines': FineSerializer(fines, many=True).data,
            'stats': {
                'total_loans': loans.count(),
                'active_loans': loans.filter(status='ACTIVE').count(),
                'returned_loans': loans.filter(status='RETURNED').count(),
                'overdue_loans': sum(1 for l in loans if l.is_overdue()),
                'total_reservations': reservations.count(),
                'pending_reservations': reservations.filter(status='PENDING').count(),
                'total_fines': fines.count(),
                'unpaid_fines': fines.filter(is_paid=False).count(),
            }
        })


class UserRegistrationAPIView(GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = RefreshToken.for_user(user)
        return Response({
            'user': CustomUserSerializer(user).data,
            'token': {'refresh': str(token), 'access': str(token.access_token)}
        }, status=201)


class UserLoginAPIView(GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserLoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data
        token = RefreshToken.for_user(user)
        _log(user, 'LOGIN', f'{user.email} logged in.')
        return Response({
            'user': CustomUserSerializer(user).data,
            'token': {'refresh': str(token), 'access': str(token.access_token)},
        })


class UserLogoutAPIView(GenericAPIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]

    def post(self, request, *args, **kwargs):
        try:
            _log(request.user, 'LOGOUT', f'{request.user.email} logged out.')
        except Exception:
            pass
        try:
            token = RefreshToken(request.data["refresh"])
            token.blacklist()
        except Exception:
            pass
        return Response(status=205)


class UserInfoAPIView(RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = CustomUserSerializer

    def get_object(self):
        return self.request.user


class ChangePasswordAPIView(GenericAPIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    serializer_class = ChangePasswordSerializer

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        user.profile.must_change_password = False
        user.profile.save()
        _log(user, 'PASSWORD_CHANGED', f'{user.email} changed their password.')
        return Response({'message': 'Password changed successfully.'})


class DepartmentListAPIView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = DepartmentSerializer
    queryset = Department.objects.all()

class LoanPeriodsAPIView(APIView):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]

    def get(self, request):
        from .models import LoanPeriodConfig
        student = LoanPeriodConfig.get_days('STUDENT')
        teacher = LoanPeriodConfig.get_days('TEACHER')
        return Response({'STUDENT': student, 'TEACHER': teacher})

    def patch(self, request):
        if not (request.user.profile.role_fk and request.user.profile.role_fk.is_admin_level):
            return Response({'error': 'Only Library Admin can update loan periods.'}, status=403)
        from .models import LoanPeriodConfig
        updated = {}
        for role in ['STUDENT', 'TEACHER']:
            if role in request.data:
                days = int(request.data[role])
                if days < 1:
                    return Response({'error': f'{role} days must be at least 1.'}, status=400)
                obj, _ = LoanPeriodConfig.objects.update_or_create(
                    role=role,
                    defaults={'days': days}
                )
                updated[role] = obj.days
        _log(request.user, 'USER_UPDATED', f'Loan periods updated: {updated}')
        return Response({'message': 'Loan periods saved successfully.', **updated})
    
class CustomRoleTitleViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    serializer_class = CustomRoleTitleSerializer
    queryset = CustomRoleTitle.objects.all()

    def _is_admin(self, user):
        return user.profile.role == 'LIBRARIAN' and user.profile.department is None

    def create(self, request, *args, **kwargs):
        if not self._is_admin(request.user):
            return Response({'error': 'Only Library Admin can create titles.'}, status=403)
        return super().create(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        if not self._is_admin(request.user):
            return Response({'error': 'Only Library Admin can delete titles.'}, status=403)
        return super().destroy(request, *args, **kwargs)
    
class RoleViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    serializer_class = RoleSerializer
    queryset = RoleModel.objects.all()

    def destroy(self, request, *args, **kwargs):
        role = self.get_object()
        if role.is_system:
            return Response({'error': 'System roles cannot be deleted.'}, status=403)
        return super().destroy(request, *args, **kwargs)

    def perform_update(self, serializer):
        instance = self.get_object()
        if instance.is_system and 'code' in self.request.data:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({'code': 'Cannot change the code of a system role.'})
        serializer.save()


class UserManagementViewSet(viewsets.ViewSet):
    """Viewset for managing users (librarians only)"""
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]
    
    def get_permissions(self):
        if self.action in ['list', 'create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), lambda r: has_permission(r.user, 'can_manage_users')]
        return [IsAuthenticated()]
    
    def list(self, request):
        """List all users"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        users = CustomUser.objects.all().order_by('-date_joined')
        
        # Filter by search query
        search = request.query_params.get('search', '')
        if search:
            users = users.filter(
                Q(email__icontains=search) | 
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search)
            )
        
        # Filter by role
        role = request.query_params.get('role', '')
        if role:
            users = users.filter(role__name=role)
        
        serializer = CustomUserSerializer(users, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, pk=None):
        """Get a specific user"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            user = CustomUser.objects.get(id=pk)
            serializer = CustomUserSerializer(user)
            return Response(serializer.data)
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    def create(self, request):
        """Create a new user (librarian only)"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = UserManagementSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(CustomUserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def update(self, request, pk=None):
        """Update a user"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            user = CustomUser.objects.get(id=pk)
            serializer = CustomUserSerializer(user, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    def destroy(self, request, pk=None):
        """Delete a user"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            user = CustomUser.objects.get(id=pk)
            # Prevent deleting yourself
            if user.id == request.user.id:
                return Response(
                    {'error': 'You cannot delete your own account'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.delete()
            return Response(
                {'message': 'User deleted successfully'},
                status=status.HTTP_204_NO_CONTENT
            )
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def assign_role(self, request, pk=None):
        """Assign a role to a user"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            user = CustomUser.objects.get(id=pk)
            role_id = request.data.get('role_id')
            
            if not role_id:
                return Response(
                    {'error': 'role_id is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            try:
                role = Role.objects.get(id=role_id)
            except Role.DoesNotExist:
                return Response(
                    {'error': 'Role not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            user.role = role
            user.save()
            
            return Response({
                'message': f'Role {role.name} assigned to {user.email}',
                'user': CustomUserSerializer(user).data
            })
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        """Toggle user active status"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            user = CustomUser.objects.get(id=pk)
            # Prevent deactivating yourself
            if user.id == request.user.id:
                return Response(
                    {'error': 'You cannot deactivate your own account'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.is_active = not user.is_active
            user.save()
            return Response({
                'message': f'User {user.email} {"activated" if user.is_active else "deactivated"}',
                'user': CustomUserSerializer(user).data
            })
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def assign_title(self, request, pk=None):
        """Assign a custom title to a user"""
        if not has_permission(request.user, 'can_manage_users'):
            return Response(
                {'error': 'Permission denied'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        try:
            user = CustomUser.objects.get(id=pk)
            custom_title = request.data.get('custom_title')
            
            user.custom_title = custom_title
            user.save()
            
            return Response({
                'message': f'Title "{custom_title}" assigned to {user.email}',
                'user': CustomUserSerializer(user).data
            })
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )