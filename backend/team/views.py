from django.conf import settings
from django.utils import translation
from django.utils.translation import get_language
from rest_framework.viewsets import ReadOnlyModelViewSet

from .models import TeamProfile
from .serializers import TeamProfileSerializer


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


class TeamProfileViewSet(ActivateLanguageFromQueryParamMixin,
                         ActiveTranslationsQuerysetMixin,
                         ReadOnlyModelViewSet):
    queryset = TeamProfile.objects.filter(display_on_site=True).select_related('user')
    serializer_class = TeamProfileSerializer
