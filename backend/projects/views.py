from django.conf import settings
from django.utils import translation
from django.utils.translation import get_language
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.viewsets import ReadOnlyModelViewSet
from django_filters import rest_framework as filters  # ⬅️ add

from config.pagination import DefaultPagination
from .models import Project
from .serializers import ProjectSerializer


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
            # one row per object in current lang
            return qs.active_translations(self.get_language_code()).distinct()
        return qs

    def finalize_response(self, request, response, *args, **kwargs):
        lang = self.get_language_code()
        if lang:
            response["Content-Language"] = lang
        vary = response.get("Vary")
        response["Vary"] = f"{vary}, Accept-Language" if vary else "Accept-Language"
        return super().finalize_response(request, response, *args, **kwargs)



class ProjectFilter(filters.FilterSet):
    service = filters.NumberFilter(field_name="service__id", lookup_expr="exact")
    category = filters.CharFilter(field_name="translations__category", lookup_expr="icontains")
    client = filters.CharFilter(field_name="translations__client", lookup_expr="icontains")

    class Meta:
        model = Project
        fields = ["service", "category", "client"]


class ProjectViewSet(
    ActivateLanguageFromQueryParamMixin,
    ActiveTranslationsQuerysetMixin,
    ReadOnlyModelViewSet
):
    serializer_class = ProjectSerializer
    pagination_class = DefaultPagination

    queryset = (
        Project.objects
        .select_related("service")
        .prefetch_related(
            "service__translations",
            "images__translations",
            "challenges__translations",
            "solutions__translations",
            "technologies__translations",   
            "results__translations",
        )
    )

    filter_backends = [DjangoFilterBackend, OrderingFilter, SearchFilter]
    filterset_class = ProjectFilter 

    ordering_fields = ["start_date", "completion_date"]
    search_fields = [
        "translations__title",
        "translations__description",
        "translations__category",
        "translations__location",
        "translations__client",         
        "service__translations__title",
    ]
