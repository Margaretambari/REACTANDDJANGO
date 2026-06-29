from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BookViewSet, BookCopyViewSet, LoanViewSet,
    ReservationViewSet, FineViewSet, ActivityLogViewSet,
    NotificationViewSet, FineConfigurationViewSet, DepartmentViewSet 
)

app_name = 'library'

# Create router and register viewsets
router = DefaultRouter()
router.register(r'books', BookViewSet, basename='book')
router.register(r'book-copies', BookCopyViewSet, basename='book-copy')
router.register(r'loans', LoanViewSet, basename='loan')
router.register(r'reservations', ReservationViewSet, basename='reservation')
router.register(r'fines', FineViewSet, basename='fine')
router.register(r'activity-logs', ActivityLogViewSet, basename='activity-log')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'fine-configurations', FineConfigurationViewSet, basename='fine-configuration')
router.register(r'departments', DepartmentViewSet, basename='department')

urlpatterns = [
    path('api/library/', include(router.urls)),
    path('', include(router.urls)),
]
