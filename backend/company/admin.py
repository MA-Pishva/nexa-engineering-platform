from django import forms
from django.conf import settings
from django.contrib import admin
from django.contrib.admin.widgets import AdminTimeWidget
from django.db.models import Case, When, Value, IntegerField
from django.utils import translation
from django.utils.translation import gettext_lazy as _, get_language
from parler.utils.context import switch_language

from .models import (
    Company, Country, State, City,
    Office, BusinessHour, OfficePhone, OfficeEmail, WEEK_ORDER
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



class BusinessHourInlineForm(forms.ModelForm):
    class Meta:
        model = BusinessHour
        fields = ('day', 'is_closed', 'start_time', 'end_time')

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            self.fields['day'].disabled = True
            self.initial['day'] = self.instance.day  


class BusinessHourInline(admin.TabularInline):
    model = BusinessHour
    form = BusinessHourInlineForm
    extra = 0
    max_num = 7
    can_delete = True
    fields = ('day', 'is_closed', 'start_time', 'end_time', 'pretty_display')
    readonly_fields = ('pretty_display',)
    formfield_overrides = {forms.TimeField: {'widget': AdminTimeWidget}}

    @admin.display(description=_('Preview'))
    def pretty_display(self, obj: BusinessHour):
        return obj.pretty() if obj and obj.pk else ""

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        order_case = Case(
            *[When(day=code, then=Value(i)) for i, code in enumerate(WEEK_ORDER)],
            output_field=IntegerField(),
        )
        return qs.order_by(order_case)

    def get_extra(self, request, obj=None, **kwargs):
        if obj is None:
            return 7
        
        existing = set(obj.business_hours.values_list('day', flat=True))
        missing = [d for d in WEEK_ORDER if d not in existing]
        return len(missing)

    def get_formset(self, request, obj=None, **kwargs):
        if obj is None:
            missing = WEEK_ORDER[:] 
        else:
            existing = set(obj.business_hours.values_list('day', flat=True))
            missing = [d for d in WEEK_ORDER if d not in existing]

        BaseFormSet = super().get_formset(request, obj, **kwargs)

        class WrappedFormSet(BaseFormSet):
            def add_fields(self2, form, index):
                super().add_fields(form, index)

                if index is None:
                    return
                
                init_count = self2.initial_form_count() or 0
                if index >= init_count:
                    extra_index = index - init_count
                    if 0 <= extra_index < len(missing):
                        form.fields['day'].initial = missing[extra_index]

        return WrappedFormSet



class OfficePhoneInline(admin.TabularInline):
    model = OfficePhone
    fields = ('label', 'number', 'order', 'is_primary')
    extra = 1


class OfficeEmailInline(admin.TabularInline):
    model = OfficeEmail
    fields = ('label', 'email', 'order', 'is_primary')
    extra = 1



class _ActivateLanguageAdminMixin:
    def _lang_for_request(self, request):
        return _active_lang(request)

    def add_view(self, request, form_url='', extra_context=None):
        with translation.override(self._lang_for_request(request)):
            return super().add_view(request, form_url, extra_context)

    def change_view(self, request, object_id, form_url='', extra_context=None):
        with translation.override(self._lang_for_request(request)):
            return super().change_view(request, object_id, form_url, extra_context)

    def changelist_view(self, request, extra_context=None):
        with translation.override(self._lang_for_request(request)):
            return super().changelist_view(request, extra_context)

    def delete_view(self, request, object_id, extra_context=None):
        with translation.override(self._lang_for_request(request)):
            return super().delete_view(request, object_id, extra_context)



class OfficeForm(forms.ModelForm):
    name_en = forms.CharField(label=_("Name (English)"), required=False)
    address_en = forms.CharField(label=_("Address (English)"), required=False, widget=forms.Textarea)
    name_fa = forms.CharField(label=_("Name (Persian)"), required=False)
    address_fa = forms.CharField(label=_("Address (Persian)"), required=False, widget=forms.Textarea)

    class Meta:
        model = Office
        fields = [
            "city",
            "projects_completed", "client_satisfaction", "total_investment",
            "countries", "team_members", "years_experience",
            "name_en", "address_en", "name_fa", "address_fa",
        ]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        obj = self.instance
        if obj and obj.pk:
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    self.fields[f"name_{lang}"].initial = getattr(obj, "name", "")
                    self.fields[f"address_{lang}"].initial = getattr(obj, "address", "")

    def save(self, commit=True):
        fallback_lang = get_language() or settings.LANGUAGE_CODE
        with translation.override(fallback_lang):
            obj = super().save(commit=False)
            if not obj.pk:
                obj.save()
            for lang in ("en", "fa"):
                with switch_language(obj, lang):
                    obj.name = self.cleaned_data.get(f"name_{lang}", "")
                    obj.address = self.cleaned_data.get(f"address_{lang}", "")
                    obj.save()
            return obj


@admin.register(Office)
class OfficeAdmin(_ActivateLanguageAdminMixin, admin.ModelAdmin):
    form = OfficeForm

    @admin.display(description=_('Name'))
    def display_name(self, obj: Office):
        tr = obj.translations.model.objects.filter(master_id=obj.pk).values_list('name', flat=True).first()
        return tr or '—'

    list_display = [
        'display_name', 'city', 'primary_phone', 'primary_email',
        'projects_completed', 'client_satisfaction'
    ]
    list_per_page = 10
    list_select_related = ['city']
    autocomplete_fields = ['city']
    search_fields = [
        'translations__name', 'city__translations__name',
        'phones__number', 'emails__email'
    ]
    list_filter = [LanguageFilter, 'city__state__country']
    inlines = [BusinessHourInline, OfficePhoneInline, OfficeEmailInline]

    fieldsets = (
        (None, {'fields': ('city',)}),
        (_('Stats'), {
            'fields': (
                'projects_completed', 'client_satisfaction', 'total_investment',
                'countries', 'team_members', 'years_experience'
            )
        }),
        (_('English'), {'fields': ('name_en', 'address_en')}),
        (_('Persian'), {'fields': ('name_fa', 'address_fa')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)

    @admin.display(description=_('Primary Phone'))
    def primary_phone(self, obj: Office):
        p = obj.phones.filter(is_primary=True).first() or obj.phones.order_by('order', 'id').first()
        return getattr(p, 'number', '')

    @admin.display(description=_('Primary Email'))
    def primary_email(self, obj: Office):
        e = obj.emails.filter(is_primary=True).first() or obj.emails.order_by('order', 'id').first()
        return getattr(e, 'email', '')



class CompanyForm(forms.ModelForm):
    class Meta:
        model = Company
        fields = ["name", "address", "city", "phone_number", "email", "website"]


@admin.register(Company)
class CompanyAdmin(_ActivateLanguageAdminMixin, admin.ModelAdmin):
    form = CompanyForm
    list_display = ['name', 'get_country', 'get_state', 'get_city', 'phone_number']
    list_per_page = 10
    list_select_related = ['city__state__country']
    autocomplete_fields = ['city']
    search_fields = [
        'name',
        'city__translations__name',
        'city__state__translations__name',
        'city__state__country__translations__name'
    ]
    list_filter = ['city__state__country']

    fieldsets = (
        (None, {'fields': ('name', 'address', 'city', 'phone_number', 'email', 'website')}),
    )

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)

    @admin.display(ordering='city__state__country__translations__name', description=_('Country'))
    def get_country(self, company: Company):
        if company.city:
            return company.city.state.country.__str__()
        return None

    @admin.display(ordering='city__state__translations__name', description=_('State'))
    def get_state(self, company: Company):
        if company.city:
            return company.city.state.__str__()
        return None

    @admin.display(ordering='city__translations__name', description=_('City'))
    def get_city(self, company: Company):
        if company.city:
            return company.city.__str__()
        return None



class _NameOnlyFormMixin(forms.ModelForm):
    name_en = forms.CharField(label=_("Name (English)"), required=False)
    name_fa = forms.CharField(label=_("Name (Persian)"), required=False)

    def _pair(self, obj):
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                self.fields[f"name_{lang}"].initial = getattr(obj, "name", "")

    def _save_pair(self, obj, cleaned):
        for lang in ("en", "fa"):
            with switch_language(obj, lang):
                obj.name = cleaned.get(f"name_{lang}", "")
                obj.save()


class CountryForm(_NameOnlyFormMixin):
    class Meta:
        model = Country
        fields = ["name_en", "name_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            self._pair(self.instance)

    def save(self, commit=True):
        with translation.override(get_language() or settings.LANGUAGE_CODE):
            obj = super().save(commit=False)
            if not obj.pk:
                obj.save()
            self._save_pair(obj, self.cleaned_data)
            return obj


class StateForm(_NameOnlyFormMixin):
    class Meta:
        model = State
        fields = ["country", "name_en", "name_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            self._pair(self.instance)

    def save(self, commit=True):
        with translation.override(get_language() or settings.LANGUAGE_CODE):
            obj = super().save(commit=False)
            if not obj.pk:
                obj.save()
            self._save_pair(obj, self.cleaned_data)
            return obj


class CityForm(_NameOnlyFormMixin):
    class Meta:
        model = City
        fields = ["state", "name_en", "name_fa"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            self._pair(self.instance)

    def save(self, commit=True):
        with translation.override(get_language() or settings.LANGUAGE_CODE):
            obj = super().save(commit=False)
            if not obj.pk:
                obj.save()
            self._save_pair(obj, self.cleaned_data)
            return obj


@admin.register(Country)
class CountryAdmin(_ActivateLanguageAdminMixin, admin.ModelAdmin):
    form = CountryForm
    list_display = ['__str__']
    search_fields = ['translations__name']
    list_filter = [LanguageFilter]

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)


@admin.register(State)
class StateAdmin(_ActivateLanguageAdminMixin, admin.ModelAdmin):
    form = StateForm
    list_display = ['__str__']
    search_fields = ['translations__name', 'country__translations__name']
    list_filter = [LanguageFilter, 'country']

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)


@admin.register(City)
class CityAdmin(_ActivateLanguageAdminMixin, admin.ModelAdmin):
    form = CityForm
    list_display = ['__str__']
    search_fields = ['translations__name', 'state__translations__name', 'state__country__translations__name']
    list_filter = [LanguageFilter, 'state__country', 'state']

    def get_queryset(self, request):
        return _distinct_lang_qs(super().get_queryset(request), request)
