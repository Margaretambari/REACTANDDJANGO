
from rest_framework.generics import GenericAPIView, RetrieveAPIView
from .serializers import CustomUserSerializer, UserRegistrationSerializer, UserLoginSerializer
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.viewsets import ModelViewSet
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CustomUser, Department
from .serializers import DepartmentSerializer

class UserViewSet(ModelViewSet):
    """ViewSet for managing users (Head Librarian only)"""
    permission_classes = [IsAuthenticated]
    serializer_class = CustomUserSerializer
    queryset = CustomUser.objects.all()

    def get_permissions(self):
        if self.action in ['assign_librarian', 'list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    @action(detail=False, methods=['post'])
    def assign_librarian(self, request):
        """Head Librarian can assign users as librarians"""
        # Check if current user is head librarian
        if not request.user.profile.role == 'LIBRARIAN' or request.user.profile.department is not None:
            return Response(
                {'error': 'Only Head Librarian can assign roles'},
                status=status.HTTP_403_FORBIDDEN
            )

        user_id = request.data.get('user_id')
        department_code = request.data.get('department_code')
        role = request.data.get('role', 'LIBRARIAN')

        if not user_id or not department_code:
            return Response(
                {'error': 'user_id and department_code are required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = CustomUser.objects.get(id=user_id)
        except CustomUser.DoesNotExist:
            return Response(
                {'error': 'User not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Check if department exists
        try:
            dept = Department.objects.get(code=department_code)
        except Department.DoesNotExist:
            return Response(
                {'error': f'Department {department_code} not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Update user profile
        user_profile = user.profile
        user_profile.role = role
        user_profile.department = dept
        user_profile.save()

        return Response({
            'message': f'User {user.email} assigned as {role} for {dept.name} department',
            'user': CustomUserSerializer(user).data
        })

    @action(detail=False, methods=['get'])
    def librarians(self, request):
        """Get all librarians (Head Librarian only)"""
        if not request.user.profile.role == 'LIBRARIAN' or request.user.profile.department is not None:
            return Response(
                {'error': 'Only Head Librarian can view all librarians'},
                status=status.HTTP_403_FORBIDDEN
            )

        librarians = CustomUser.objects.filter(profile__role='LIBRARIAN')
        serializer = self.get_serializer(librarians, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def non_librarians(self, request):
        """Get all non-librarian users (Head Librarian only)"""
        if not request.user.profile.role == 'LIBRARIAN' or request.user.profile.department is not None:
            return Response(
                {'error': 'Only Head Librarian can view this'},
                status=status.HTTP_403_FORBIDDEN
            )

        non_librarians = CustomUser.objects.exclude(profile__role='LIBRARIAN')
        serializer = self.get_serializer(non_librarians, many=True)
        return Response(serializer.data)

class UserRegistrationAPIView(GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def post (self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = RefreshToken.for_user(user)
        return Response({
            'user': CustomUserSerializer(user).data,
            'token': {
                'refresh': str(token),
                'access': str(token.access_token)
            }
        }, status=status.HTTP_201_CREATED)
    
class UserLoginAPIView(GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = UserLoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data
        token = RefreshToken.for_user(user)
        return Response({
            'user': CustomUserSerializer(user).data,
            'token': {
                'refresh': str(token),
                'access': str(token.access_token),
            }
        }, status=status.HTTP_200_OK)

class UserLogoutAPIView(GenericAPIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception:
            return Response(status=status.HTTP_400_BAD_REQUEST)

class UserInfoAPIView(RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = CustomUserSerializer

    def get_object(self):
        return self.request.user
        
from rest_framework.generics import ListAPIView

class DepartmentListAPIView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = DepartmentSerializer
    queryset = Department.objects.all()