from rest_framework.generics import GenericAPIView, RetrieveAPIView, ListAPIView
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.viewsets import ModelViewSet
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.views import APIView

from .models import CustomUser, Department, profile
from .serializers import (
    CustomUserSerializer, UserRegistrationSerializer, UserLoginSerializer,
    DepartmentSerializer, AdminCreateUserSerializer, ChangePasswordSerializer
)


def _log(user, action, description):
    """Helper to create activity logs without circular imports."""
    try:
        from library.models import ActivityLog
        ActivityLog.objects.create(user=user, action=action, description=description)
    except Exception:
        pass


class UserViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated]
    authentication_classes = [JWTAuthentication]
    serializer_class = CustomUserSerializer
    queryset = CustomUser.objects.all()

    # ── existing: assign_librarian
    @action(detail=False, methods=['post'])
    def assign_librarian(self, request):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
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
        u.profile.role = role
        u.profile.department = dept
        u.profile.save()
        return Response({'message': f'{u.email} assigned as {role} for {dept.name}.', 'user': CustomUserSerializer(u).data})

    @action(detail=False, methods=['get'])
    def librarians(self, request):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
            return Response({'error': 'Only Library Admin.'}, status=403)
        qs = CustomUser.objects.filter(profile__role='LIBRARIAN')
        return Response(self.get_serializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def non_librarians(self, request):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
            return Response({'error': 'Only Library Admin.'}, status=403)
        qs = CustomUser.objects.exclude(profile__role='LIBRARIAN')
        return Response(self.get_serializer(qs, many=True).data)

    @action(detail=False, methods=['post'])
    def create_user(self, request):
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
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
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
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
            prof.role = request.data['role']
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
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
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
        _log(request.user, 'LOGOUT', f'{request.user.email} logged out.')
        try:
            token = RefreshToken(request.data["refresh"])
            token.blacklist()
            return Response(status=205)
        except Exception:
            return Response(status=400)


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
        if not (request.user.profile.role == 'LIBRARIAN' and request.user.profile.department is None):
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