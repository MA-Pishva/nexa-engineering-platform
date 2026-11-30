from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TeamProfileViewSet

router = DefaultRouter()
router.register(r'profiles', TeamProfileViewSet, basename='teamprofile')

urlpatterns = [
    path('', include(router.urls)),
]
