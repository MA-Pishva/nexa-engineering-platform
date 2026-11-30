from django.conf import settings
from django.utils import translation
from django.utils.translation import get_language
from rest_framework.mixins import CreateModelMixin
from rest_framework.viewsets import ReadOnlyModelViewSet, GenericViewSet
from rest_framework.throttling import ScopedRateThrottle
from .models import Service, ServiceRequest, Tag
from .serializers import ServiceSerializer, ServiceRequestSerializer, TagSerializer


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
        lang = self.get_language_code()
        if lang:
            response["Content-Language"] = lang
        vary = response.get("Vary")
        response["Vary"] = f"{vary}, Accept-Language" if vary else "Accept-Language"
        return super().finalize_response(request, response, *args, **kwargs)


class TagViewSet(ActivateLanguageFromQueryParamMixin, ActiveTranslationsQuerysetMixin, ReadOnlyModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer


class ServiceViewSet(ActivateLanguageFromQueryParamMixin, ActiveTranslationsQuerysetMixin, ReadOnlyModelViewSet):
    queryset = Service.objects.prefetch_related("tags__translations")
    serializer_class = ServiceSerializer


class ServiceRequestViewSet(
    ActivateLanguageFromQueryParamMixin,
    ActiveTranslationsQuerysetMixin,
    CreateModelMixin,
    GenericViewSet,
):
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "service_requests"
    queryset = ServiceRequest.objects.all()
    serializer_class = ServiceRequestSerializer
