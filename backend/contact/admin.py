from django import forms
from django.conf import settings
from django.contrib import admin
from django.utils.translation import gettext_lazy as _, get_language
from parler.utils.context import switch_language

from .models import ContactSubmission, ContactPageContent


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


@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'status', 'submitted_at')
    list_filter = ('status', 'submitted_at')
    search_fields = ('name', 'email', 'message')
    readonly_fields = ('name', 'email', 'message', 'submitted_at')
    fieldsets = (
        (None, {'fields': ('name', 'email', 'message', 'submitted_at')}),
        (_('Management'), {'fields': ('status',)}),
    )

    def has_add_permission(self, request):
        return False


class ContactPageContentForm(forms.ModelForm):
    page_title_en = forms.CharField(label=_("Page title (English)"), required=False)
    intro_en = forms.CharField(label=_("Intro (English)"), required=False, widget=forms.Textarea)
    success_message_en = forms.CharField(label=_("Success message (English)"), required=False, widget=forms.Textarea)

    page_title_fa = forms.CharField(label=_("Page title (Persian)"), required=False)
    intro_fa = forms.CharField(label=_("Intro (Persian)"), required=False, widget=forms.Textarea)
    success_message_fa = forms.CharField(label=_("Success message (Persian)"), required=False, widget=forms.Textarea)

    class Meta:
        model = ContactPageContent
        fields = ["is_active",
                  "page_title_en", "intro_en", "success_message_en",
                  "page_title_fa", "intro_fa", "success_message_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"page_title_{lang}"].initial = getattr(obj, "page_title", "")
                    self.fields[f"intro_{lang}"].initial = getattr(obj, "intro", "")
                    self.fields[f"success_message_{lang}"].initial = getattr(obj, "success_message", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.page_title = self.cleaned_data.get(f"page_title_{lang}", "")
                obj.intro = self.cleaned_data.get(f"intro_{lang}", "")
                obj.success_message = self.cleaned_data.get(f"success_message_{lang}", "")
                obj.save()
        return obj


@admin.register(ContactPageContent)
class ContactPageContentAdmin(admin.ModelAdmin):
    form = ContactPageContentForm
    list_display = ['page_title', 'is_active']
    list_editable = ['is_active']
    list_filter = [LanguageFilter, 'is_active']
    search_fields = ['translations__page_title', 'translations__intro', 'translations__success_message']

    fieldsets = (
        (None, {'fields': ('is_active',)}),
        (_('English'), {'fields': ('page_title_en', 'intro_en', 'success_message_en')}),
        (_('Persian'), {'fields': ('page_title_fa', 'intro_fa', 'success_message_fa')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)
    