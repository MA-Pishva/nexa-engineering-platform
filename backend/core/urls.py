from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'slides', views.SlideshowSlideViewSet, basename='slide')
router.register(r'company-values', views.CompanyValueViewSet, basename='companyvalue')

urlpatterns = [
    path('', include(router.urls)),
]
