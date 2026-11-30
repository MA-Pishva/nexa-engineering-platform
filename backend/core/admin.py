from django import forms
from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _, get_language
from parler.utils.context import switch_language

from .models import SlideshowSlide, CompanyValue


def _active_lang(request):
    return get_language() or getattr(request, "LANGUAGE_CODE", None) or settings.LANGUAGE_CODE

def _distinct_lang_qs(qs, request):
    model = getattr(qs, "model", None)
    lang = _active_lang(request)
    if model and hasattr(model, "translations"):
        qs = qs.active_translations(lang)
    return qs.distinct()

class LanguageFilter(admin.SimpleListFilter):
    title = _('Translation language')
    parameter_name = 'lang'

    def lookups(self, request, model_admin):
        return settings.LANGUAGES

    def queryset(self, request, queryset):
        if self.value():
            return queryset.filter(translations__language_code=self.value()).distinct()
        return queryset



class SlideshowSlideForm(forms.ModelForm):
    title_en = forms.CharField(label=_("Title (English)"), required=False)
    subtitle_en = forms.CharField(label=_("Subtitle (English)"), required=False)
    title_fa = forms.CharField(label=_("Title (Persian)"), required=False)
    subtitle_fa = forms.CharField(label=_("Subtitle (Persian)"), required=False)

    class Meta:
        model = SlideshowSlide
        fields = ["image", "link", "is_active", "display_order",
                  "title_en", "subtitle_en", "title_fa", "subtitle_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"title_{lang}"].initial = getattr(obj, "title", "")
                    self.fields[f"subtitle_{lang}"].initial = getattr(obj, "subtitle", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.title = self.cleaned_data.get(f"title_{lang}", "")
                obj.subtitle = self.cleaned_data.get(f"subtitle_{lang}", "")
                obj.save()
        return obj


@admin.register(SlideshowSlide)
class SlideshowSlideAdmin(admin.ModelAdmin):
    form = SlideshowSlideForm
    list_display = ('title', 'subtitle', 'is_active', 'display_order', 'image_preview')
    list_editable = ('is_active', 'display_order')
    list_filter = [LanguageFilter, 'is_active']
    search_fields = ('translations__title', 'translations__subtitle')
    readonly_fields = ('image_preview',)

    fieldsets = (
        (None, {'fields': ('image', 'link', 'is_active', 'display_order', 'image_preview')}),
        (_('English'), {'fields': ('title_en', 'subtitle_en')}),
        (_('Persian'), {'fields': ('title_fa', 'subtitle_fa')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)

    @admin.display(description=_('Preview'))
    def image_preview(self, obj):
        if getattr(obj, 'image', None):
            try:
                return format_html('<img src="{}" width="150" />', obj.image.url)
            except Exception:
                return "—"
        return "—"



class CompanyValueForm(forms.ModelForm):
    title_en = forms.CharField(label=_("Title (English)"), required=False)
    description_en = forms.CharField(label=_("Description (English)"), required=False, widget=forms.Textarea)
    title_fa = forms.CharField(label=_("Title (Persian)"), required=False)
    description_fa = forms.CharField(label=_("Description (Persian)"), required=False, widget=forms.Textarea)

    class Meta:
        model = CompanyValue
        fields = ["icon", "display_order",
                  "title_en", "description_en", "title_fa", "description_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"title_{lang}"].initial = getattr(obj, "title", "")
                    self.fields[f"description_{lang}"].initial = getattr(obj, "description", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.title = self.cleaned_data.get(f"title_{lang}", "")
                obj.description = self.cleaned_data.get(f"description_{lang}", "")
                obj.save()
        return obj


@admin.register(CompanyValue)
class CompanyValueAdmin(admin.ModelAdmin):
    form = CompanyValueForm
    list_display = ('title', 'icon', 'display_order')
    list_editable = ('display_order',)
    list_filter = [LanguageFilter]
    search_fields = ('translations__title', 'translations__description')

    fieldsets = (
        (None, {'fields': ('icon', 'display_order')}),
        (_('English'), {'fields': ('title_en', 'description_en')}),
        (_('Persian'), {'fields': ('title_fa', 'description_fa')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)
