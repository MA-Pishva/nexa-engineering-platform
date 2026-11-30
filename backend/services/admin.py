from django import forms
from django.contrib import admin
from django.utils.translation import gettext_lazy as _
from parler.utils.context import switch_language
from django.utils.translation import get_language
from django.conf import settings
from team.models import TeamProfile
from .models import Service, ServiceRequest, Tag


class AssignedToFilter(admin.SimpleListFilter):
    title = _('Assigned To')
    parameter_name = 'assigned_to'

    def lookups(self, request, model_admin):
        qs = TeamProfile.objects.select_related('user').all()
        return [(tp.pk, tp.user.get_full_name() or tp.user.username) for tp in qs]

    def queryset(self, request, queryset):
        if self.value():
            return queryset.filter(assigned_to_id=self.value())
        return queryset


class TagAdminForm(forms.ModelForm):
    tag_name_en = forms.CharField(label=_("Tag Name (English)"), required=False)
    tag_name_fa = forms.CharField(label=_("Tag Name (Persian)"), required=False)

    class Meta:
        model = Tag
        fields = [] 

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"tag_name_{lang}"].initial = getattr(obj, "tag_name", "")

    def save(self, commit=True):
        obj = super().save(commit=False)
        if not obj.pk:
            obj.save()  
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.tag_name = self.cleaned_data.get(f"tag_name_{lang}", "")
                obj.save()
        return obj


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    form = TagAdminForm
    list_display = ["__str__"]
    search_fields = ["translations__tag_name"]
    fieldsets = (
        (None, {"fields": ()}),
        (_("English"), {"fields": ("tag_name_en",)}),
        (_("Persian"), {"fields": ("tag_name_fa",)}),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        lang = get_language() or getattr(request, "LANGUAGE_CODE", None) or settings.LANGUAGE_CODE
        return qs.active_translations(lang).distinct()


class ServiceAdminForm(forms.ModelForm):
    title_en = forms.CharField(label=_("Service Title (English)"), required=False)
    description_en = forms.CharField(
        label=_("Description (English)"), required=False, widget=forms.Textarea
    )
    title_fa = forms.CharField(label=_("Service Title (Persian)"), required=False)
    description_fa = forms.CharField(
        label=_("Description (Persian)"), required=False, widget=forms.Textarea
    )

    class Meta:
        model = Service
        fields = ["image_url", "tags", "title_en", "description_en", "title_fa", "description_fa"]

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
        self.save_m2m()
        return obj


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    form = ServiceAdminForm
    list_display = ["__str__"]
    search_fields = ["translations__title", "translations__description"]
    filter_horizontal = ["tags"]
    fieldsets = (
        (None, {"fields": ("image_url", "tags")}),
        (_("English"), {"fields": ("title_en", "description_en")}),
        (_("Persian"), {"fields": ("title_fa", "description_fa")}),
    )

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        lang = get_language() or getattr(request, "LANGUAGE_CODE", None) or settings.LANGUAGE_CODE
        return qs.active_translations(lang).distinct()

    def formfield_for_manytomany(self, db_field, request, **kwargs):
        if db_field.name == "tags":
            lang = get_language() or getattr(request, "LANGUAGE_CODE", None) or settings.LANGUAGE_CODE
            kwargs["queryset"] = (
                Tag.objects.active_translations(lang)
                .order_by("translations__tag_name")
                .distinct()
            )
        return super().formfield_for_manytomany(db_field, request, **kwargs)


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):
    list_display = ['company_display', 'service_display', 'status', 'contact_full_name', 'assigned_to', 'submitted_at']
    list_select_related = ['company', 'service', 'assigned_to__user']
    list_filter = ['status', 'service', AssignedToFilter]
    list_editable = ['status', 'assigned_to']
    search_fields = ['company__name', 'contact_full_name', 'service__translations__title']
    autocomplete_fields = ['company', 'service', 'assigned_to']
    readonly_fields = ['submitted_at']

    def company_display(self, obj):
        return getattr(obj.company, "safe_translation_getter", lambda *a, **k: str(obj.company))(
            "name", any_language=True
        ) or f"Company #{obj.company_id}"
    company_display.short_description = _("Requesting Company")
    company_display.admin_order_field = 'company__name'  # ⬅️ updated

    def service_display(self, obj):
        return getattr(obj.service, "safe_translation_getter", lambda *a, **k: str(obj.service))(
            "title", any_language=True
        ) or f"Service #{obj.service_id}"
    service_display.short_description = _("Requested Service")
    service_display.admin_order_field = 'service__translations__title'
