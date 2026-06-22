from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import register_user, login_user, DoctorViewSet, AppointmentViewSet

router = DefaultRouter()
router.register(r'doctors', DoctorViewSet)
router.register(r'appointments', AppointmentViewSet, basename='appointment')

urlpatterns = [
    path('register/', register_user),
    path('login/', login_user),
    path('', include(router.urls)),
]