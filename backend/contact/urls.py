from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ContactSubmissionViewSet, ContactContentViewSet

router = DefaultRouter()
router.register(r'submissions', ContactSubmissionViewSet, basename='contactsubmission')
router.register(r'content', ContactContentViewSet, basename='contactcontent')

urlpatterns = [
    path('', include(router.urls)),
]
