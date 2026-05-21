from django.urls import path
from .views import *
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', UserRegistrationAPIView.as_view(), name='register-User'),
    path('login/', UserLoginAPIView.as_view(), name='login-User'),
    path('logout/', UserLogoutAPIView.as_view(), name='logout-User'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('user/', UserInfoAPIView.as_view(), name='user-info'),
]
