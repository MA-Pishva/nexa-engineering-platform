from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'countries', views.CountryViewSet, basename='country')
router.register(r'states', views.StateViewSet, basename='state')
router.register(r'cities', views.CityViewSet, basename='city')
router.register(r'companies', views.CompanyViewSet, basename='company')
router.register(r'offices', views.OfficeViewSet, basename='office')

urlpatterns = [
    path('', include(router.urls)),
]
