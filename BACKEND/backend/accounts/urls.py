from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    DepartmentListAPIView,
    UserRegistrationAPIView,
    UserLoginAPIView,
    UserLogoutAPIView,
    UserInfoAPIView,
    UserViewSet,
    LoanPeriodsAPIView,
    ChangePasswordAPIView,
    RoleViewSet,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='users')
router.register(r'roles', RoleViewSet, basename='roles')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/register/', UserRegistrationAPIView.as_view(), name='register-User'),
    path('auth/login/', UserLoginAPIView.as_view(), name='login-User'),
    path('auth/logout/', UserLogoutAPIView.as_view(), name='logout-User'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/departments/', DepartmentListAPIView.as_view(), name='departments'),
    path('auth/user/', UserInfoAPIView.as_view(), name='user-info'),
    path('auth/change-password/', ChangePasswordAPIView.as_view(), name='change-password'),
    path('auth/loan-periods/', LoanPeriodsAPIView.as_view(), name='loan-periods'),
]