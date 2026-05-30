from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('auth/register/', UserRegistrationAPIView.as_view(), name='register-User'),
    path('auth/login/', UserLoginAPIView.as_view(), name='login-User'),
    path('auth/logout/', UserLogoutAPIView.as_view(), name='logout-User'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/user/', UserInfoAPIView.as_view(), name='user-info'),
]
