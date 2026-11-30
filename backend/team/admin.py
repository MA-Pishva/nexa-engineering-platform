from django import forms
from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _, get_language
from parler.utils.context import switch_language

from .models import TeamProfile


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


class TeamAdminForm(forms.ModelForm):
    full_name_en = forms.CharField(label=_("Full name (English)"), required=False)
    job_title_en = forms.CharField(label=_("Job title (English)"), required=False)
    specialty_en = forms.CharField(label=_("Specialty (English)"), required=False)
    bio_en = forms.CharField(label=_("Bio (English)"), required=False, widget=forms.Textarea)

    full_name_fa = forms.CharField(label=_("Full name (Persian)"), required=False)
    job_title_fa = forms.CharField(label=_("Job title (Persian)"), required=False)
    specialty_fa = forms.CharField(label=_("Specialty (Persian)"), required=False)
    bio_fa = forms.CharField(label=_("Bio (Persian)"), required=False, widget=forms.Textarea)

    class Meta:
        model = TeamProfile
        fields = ["user", "profile_picture", "experience", "display_on_site",
                  "full_name_en", "job_title_en", "specialty_en", "bio_en",
                  "full_name_fa", "job_title_fa", "specialty_fa", "bio_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"full_name_{lang}"].initial = getattr(obj, "full_name", "")
                    self.fields[f"job_title_{lang}"].initial = getattr(obj, "job_title", "")
                    self.fields[f"specialty_{lang}"].initial = getattr(obj, "specialty", "")
                    self.fields[f"bio_{lang}"].initial = getattr(obj, "bio", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.full_name = self.cleaned_data.get(f"full_name_{lang}", "")
                obj.job_title = self.cleaned_data.get(f"job_title_{lang}", "")
                obj.specialty = self.cleaned_data.get(f"specialty_{lang}", "")
                obj.bio = self.cleaned_data.get(f"bio_{lang}", "")
                obj.save()
        return obj


@admin.register(TeamProfile)
class TeamAdmin(admin.ModelAdmin):
    form = TeamAdminForm
    list_display = ['full_name', 'job_title', 'experience', 'specialty', 'image_preview', 'display_on_site']
    list_editable = ['display_on_site', 'experience']
    list_filter = [LanguageFilter, 'display_on_site']
    search_fields = [
        'translations__full_name',
        'user__username',
        'translations__job_title',
        'translations__specialty',
        'translations__bio',
    ]
    list_per_page = 10
    autocomplete_fields = ['user']
    readonly_fields = ('image_preview',)

    fieldsets = (
        (None, {
            'fields': ('user', 'profile_picture', 'image_preview', 'experience', 'display_on_site')
        }),
        (_('English'), {
            'fields': ('full_name_en', 'job_title_en', 'specialty_en', 'bio_en')
        }),
        (_('Persian'), {
            'fields': ('full_name_fa', 'job_title_fa', 'specialty_fa', 'bio_fa')
        }),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)

    @admin.display(description=_('Preview'))
    def image_preview(self, obj: TeamProfile):
        if obj.profile_picture and hasattr(obj.profile_picture, 'url'):
            return format_html(
                '<img src="{}" width="50" height="50" style="object-fit:cover;border-radius:50%;" />',
                obj.profile_picture.url
            )
        return "—"
