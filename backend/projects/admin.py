from django import forms
from django.conf import settings
from django.contrib import admin
from django.utils.html import format_html
from django.utils.translation import gettext_lazy as _, get_language
from parler.utils.context import switch_language

from .models import (
    Project, ProjectImage, ProjectChallenge,
    ProjectSolution, ProjectTechnology, ProjectResult
)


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


class ProjectAdminForm(forms.ModelForm):
    title_en = forms.CharField(label=_("Title (English)"), required=False)
    description_en = forms.CharField(label=_("Description (English)"), required=False, widget=forms.Textarea)
    category_en = forms.CharField(label=_("Category (English)"), required=False)
    location_en = forms.CharField(label=_("Location (English)"), required=False)
    client_en = forms.CharField(label=_("Client (English)"), required=False)
    title_fa = forms.CharField(label=_("Title (Persian)"), required=False)
    description_fa = forms.CharField(label=_("Description (Persian)"), required=False, widget=forms.Textarea)
    category_fa = forms.CharField(label=_("Category (Persian)"), required=False)
    location_fa = forms.CharField(label=_("Location (Persian)"), required=False)
    client_fa = forms.CharField(label=_("Client (Persian)"), required=False)

    class Meta:
        model = Project
        fields = ["service", "completion_date",
                  "title_en", "description_en", "category_en", "location_en", "client_en",
                  "title_fa", "description_fa", "category_fa", "location_fa", "client_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"title_{lang}"].initial = getattr(obj, "title", "")
                    self.fields[f"description_{lang}"].initial = getattr(obj, "description", "")
                    self.fields[f"category_{lang}"].initial = getattr(obj, "category", "")
                    self.fields[f"location_{lang}"].initial = getattr(obj, "location", "")
                    self.fields[f"client_{lang}"].initial = getattr(obj, "client", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.title = self.cleaned_data.get(f"title_{lang}", "")
                obj.description = self.cleaned_data.get(f"description_{lang}", "")
                obj.category = self.cleaned_data.get(f"category_{lang}", "")
                obj.location = self.cleaned_data.get(f"location_{lang}", "")
                obj.client = self.cleaned_data.get(f"client_{lang}", "")
                obj.save()
        return obj


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    form = ProjectAdminForm
    list_display = ['title', 'service', 'client', 'category', 'completion_date']
    list_filter = ['service', LanguageFilter]
    list_select_related = ['service']
    list_per_page = 10
    search_fields = [
        'translations__title',
        'translations__description',
        'translations__category',
        'translations__location',
        'translations__client',
        'service__translations__title',
    ]
    autocomplete_fields = ['service']

    fieldsets = (
        (None, {'fields': ('service', 'completion_date')}),
        (_('English'), {'fields': ('title_en', 'description_en', 'category_en', 'location_en', 'client_en')}),
        (_('Persian'), {'fields': ('title_fa', 'description_fa', 'category_fa', 'location_fa', 'client_fa')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)


class ProjectImageForm(forms.ModelForm):
    alt_text_en = forms.CharField(label=_("Alt Text (English)"), required=False)
    alt_text_fa = forms.CharField(label=_("Alt Text (Persian)"), required=False)

    class Meta:
        model = ProjectImage
        fields = ["image", "alt_text_en", "alt_text_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk and hasattr(obj, "translations"):
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"alt_text_{lang}"].initial = getattr(obj, "alt_text", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        if hasattr(obj, "translations"):
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    obj.alt_text = self.cleaned_data.get(f"alt_text_{lang}", "")
                    obj.save()
        return obj


class ProjectImageInline(admin.TabularInline):
    model = ProjectImage
    form = ProjectImageForm
    extra = 1
    readonly_fields = ('image_preview',)

    @admin.display(description=_('Preview'))
    def image_preview(self, obj):
        if getattr(obj, 'image', None):
            try:
                return format_html('<img src="{}" width="150" />', obj.image.url)
            except Exception:
                return "—"
        return "—"


def _mk_dual_desc_inline(model_cls, text_field="description", text_label=_("Description")):
    class _Form(forms.ModelForm):
        text_en = forms.CharField(label=f"{text_label} (English)", required=False, widget=forms.Textarea)
        text_fa = forms.CharField(label=f"{text_label} (Persian)", required=False, widget=forms.Textarea)

        class Meta:
            model = model_cls
            fields = ["text_en", "text_fa"]

        def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            obj = self.instance
            if obj and obj.pk and hasattr(obj, "translations"):
                for lang in ("en", "fa"):
                    with switch_language(obj, lang):
                        self.fields[f"text_{lang}"].initial = getattr(obj, text_field, "")

        def save(self, commit=True):
            obj = super().save(commit=False)
            if not obj.pk:
                obj.save()
            if hasattr(obj, "translations"):
                for lang in ("en", "fa"):
                    with switch_language(obj, lang):
                        setattr(obj, text_field, self.cleaned_data.get(f"text_{lang}", ""))
                        obj.save()
            return obj

    class _Inline(admin.StackedInline):
        model = model_cls
        form = _Form
        extra = 1

    return _Inline


ProjectChallengeInline = _mk_dual_desc_inline(ProjectChallenge, text_field="description", text_label=_("Challenge Description"))
ProjectSolutionInline  = _mk_dual_desc_inline(ProjectSolution,  text_field="description", text_label=_("Solution Description"))
ProjectResultInline    = _mk_dual_desc_inline(ProjectResult,    text_field="description", text_label=_("Result Description"))


class ProjectTechnologyForm(forms.ModelForm):
    name_en = forms.CharField(label=_("Technology Name (English)"), required=False)
    name_fa = forms.CharField(label=_("Technology Name (Persian)"), required=False)

    class Meta:
        model = ProjectTechnology
        fields = ["name_en", "name_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk and hasattr(obj, "translations"):
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"name_{lang}"].initial = getattr(obj, "name", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        if hasattr(obj, "translations"):
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    obj.name = self.cleaned_data.get(f"name_{lang}", "")
                    obj.save()
        return obj


class ProjectTechnologyInline(admin.TabularInline):
    model = ProjectTechnology
    form = ProjectTechnologyForm
    extra = 1


ProjectAdmin.inlines = [
    ProjectImageInline,
    ProjectChallengeInline,
    ProjectSolutionInline,
    ProjectTechnologyInline,
    ProjectResultInline,
]
