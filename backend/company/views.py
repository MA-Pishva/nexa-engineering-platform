from django.conf import settings
from django.utils import translation
from django.utils.translation import get_language
from rest_framework import viewsets
from rest_framework.response import Response

from config.pagination import DefaultPagination
from .models import Country, City, State, Company, Office
from .serializers import (
    CountrySerializer, StateSerializer, CitySerializer,
    CompanySerializer, OfficeSerializer
)


class ActivateLanguageFromQueryParamMixin:
    query_param = "lang"

    def initial(self, request, *args, **kwargs):
        lang = request.query_params.get(self.query_param)
        if lang:
            translation.activate(lang)
            request.LANGUAGE_CODE = lang
        super().initial(request, *args, **kwargs)


class ActiveTranslationsQuerysetMixin:
    def get_language_code(self):
        return get_language() or getattr(self.request, "LANGUAGE_CODE", None) or settings.LANGUAGE_CODE

    def get_queryset(self):
        qs = super().get_queryset()
        model = getattr(qs, "model", None)
        if model and hasattr(model, "translations"):
            return qs.active_translations(self.get_language_code()).distinct()
        return qs

    def finalize_response(self, request, response, *args, **kwargs):
        lang = getattr(self, "get_language_code", lambda: None)()
        if lang:
            response["Content-Language"] = lang
        vary = response.get("Vary")
        response["Vary"] = f"{vary}, Accept-Language" if vary else "Accept-Language"
        return super().finalize_response(request, response, *args, **kwargs)



class CountryViewSet(ActivateLanguageFromQueryParamMixin,
                     ActiveTranslationsQuerysetMixin,
                     viewsets.ReadOnlyModelViewSet):
    serializer_class = CountrySerializer
    pagination_class = DefaultPagination
    queryset = Country.objects.all()

    def get_queryset(self):
        qs = super().get_queryset()
        order_field = 'translations__name' if hasattr(Country, 'translations') else 'name'
        qs = qs.order_by(order_field)
        q = self.request.query_params.get('q') or self.request.query_params.get('search')
        if q:
            name_field = 'translations__name__istartswith' if hasattr(Country, 'translations') else 'name__istartswith'
            qs = qs.filter(**{name_field: q})
        return qs


class StateViewSet(ActivateLanguageFromQueryParamMixin,
                   ActiveTranslationsQuerysetMixin,
                   viewsets.ReadOnlyModelViewSet):
    serializer_class = StateSerializer
    pagination_class = DefaultPagination
    queryset = State.objects.select_related('country')

    def get_queryset(self):
        qs = super().get_queryset()
        order_field = 'translations__name' if hasattr(State, 'translations') else 'name'
        qs = qs.order_by(order_field)
        country_id = self.request.query_params.get('country_id')
        if country_id:
            qs = qs.filter(country_id=country_id)
        q = self.request.query_params.get('q') or self.request.query_params.get('search')
        if q:
            name_field = 'translations__name__istartswith' if hasattr(State, 'translations') else 'name__istartswith'
            qs = qs.filter(**{name_field: q})
        return qs


class CityViewSet(ActivateLanguageFromQueryParamMixin,
                  ActiveTranslationsQuerysetMixin,
                  viewsets.ReadOnlyModelViewSet):
    serializer_class = CitySerializer
    pagination_class = DefaultPagination
    queryset = City.objects.select_related('state__country')

    def get_queryset(self):
        qs = super().get_queryset()
        order_field = 'translations__name' if hasattr(City, 'translations') else 'name'
        qs = qs.order_by(order_field)
        state_id = self.request.query_params.get('state_id')
        if state_id:
            qs = qs.filter(state_id=state_id)
        q = self.request.query_params.get('q') or self.request.query_params.get('search')
        if q:
            name_field = 'translations__name__istartswith' if hasattr(City, 'translations') else 'name__istartswith'
            qs = qs.filter(**{name_field: q})
        return qs



class CompanyViewSet(ActivateLanguageFromQueryParamMixin,
                     ActiveTranslationsQuerysetMixin,
                     viewsets.ReadOnlyModelViewSet):
    
    serializer_class = CompanySerializer
    pagination_class = DefaultPagination
    queryset = Company.objects.select_related('city__state__country').order_by('name')



class OfficeViewSet(ActivateLanguageFromQueryParamMixin,
                    ActiveTranslationsQuerysetMixin,
                    viewsets.ReadOnlyModelViewSet):

    serializer_class = OfficeSerializer
    pagination_class = DefaultPagination
    queryset = (
        Office.objects
        .select_related('city__state__country')
        .prefetch_related('translations', 'business_hours')
    )

    def get_queryset(self):
        qs = super().get_queryset().order_by('translations__name')
        # Optional filters
        city_id = self.request.query_params.get('city_id')
        state_id = self.request.query_params.get('state_id')
        country_id = self.request.query_params.get('country_id')
        q = self.request.query_params.get('q') or self.request.query_params.get('search')

        if city_id:
            qs = qs.filter(city_id=city_id)
        if state_id:
            qs = qs.filter(city__state_id=state_id)
        if country_id:
            qs = qs.filter(city__state__country_id=country_id)
        if q:
            qs = qs.filter(translations__name__istartswith=q)
        return qs.distinct()
