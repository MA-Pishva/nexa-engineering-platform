from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError
from django.utils import formats
from parler.models import TranslatableModel, TranslatedFields



def _any_translated_value(instance, field_name: str):

    if not instance.pk:
        return None
    try:
        tr_model = instance.translations.model
        return tr_model.objects.filter(master_id=instance.pk).values_list(field_name, flat=True).first()
    except Exception:
        return None


def _fmt_time(t):
    """Format time like '8:00 AM'. Uses Django's time_format for i18n."""
    if not t:
        return ""
    # "g:i A" = 12h without leading zero, minutes, AM/PM
    return formats.time_format(t, "g:i A")


# For grouping we want Saturday-first order (common in many regions incl. Iran)
WEEK_ORDER = ['SAT', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI']
DAY_LABELS = {
    'MON': _('Monday'),
    'TUE': _('Tuesday'),
    'WED': _('Wednesday'),
    'THU': _('Thursday'),
    'FRI': _('Friday'),
    'SAT': _('Saturday'),
    'SUN': _('Sunday'),
}



class Country(TranslatableModel):
    translations = TranslatedFields(
        name=models.CharField(max_length=100, verbose_name=_('Country Name'))
    )
    phone_code = models.CharField(max_length=10, blank=True, verbose_name=_('Phone Code'))

    class Meta:
        ordering = ['translations__name']
        verbose_name = _('Country')
        verbose_name_plural = _('Countries')

    def __str__(self):
        return _any_translated_value(self, 'name') or '—'


class State(TranslatableModel):
    translations = TranslatedFields(
        name=models.CharField(max_length=100, verbose_name=_('State Name'))
    )
    country = models.ForeignKey(Country, on_delete=models.CASCADE, related_name='states')

    class Meta:
        ordering = ['translations__name']
        verbose_name = _('State')
        verbose_name_plural = _('States')

    def __str__(self):
        n = _any_translated_value(self, 'name') or '—'
        return f"{n}, {self.country}"


class City(TranslatableModel):
    translations = TranslatedFields(
        name=models.CharField(max_length=100, verbose_name=_('City Name'))
    )
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name='cities')

    class Meta:
        ordering = ['translations__name']
        verbose_name = _('City')
        verbose_name_plural = _('Cities')

    def __str__(self):
        n = _any_translated_value(self, 'name') or '—'
        return f"{n}, {self.state}"



class Company(models.Model):
    name = models.CharField(_('Company Name'), max_length=255, blank=True)
    address = models.TextField(_('Address'), blank=True)
    city = models.ForeignKey(City, on_delete=models.PROTECT, verbose_name=_('City'))
    phone_number = models.CharField(_('Phone Number'), max_length=32)
    email = models.EmailField(_('Email'), unique=True)
    website = models.URLField(_('Website'), blank=True)

    class Meta:
        ordering = ['name']
        verbose_name = _('Company')
        verbose_name_plural = _('Companies')

    def __str__(self):
        return self.name or '—'



class Office(TranslatableModel):
    city = models.ForeignKey(City, on_delete=models.PROTECT, verbose_name=_('City'))
    translations = TranslatedFields(
        name=models.CharField(_('Office Name'), max_length=255),
        address=models.TextField(_('Office Address')),
    )
    projects_completed = models.PositiveIntegerField(_('Projects Completed'), default=0)
    client_satisfaction = models.PositiveSmallIntegerField(
        _('Client Satisfaction'),
        default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    total_investment = models.CharField(_('Total Investment'), max_length=100, blank=True)
    countries = models.PositiveIntegerField(_('Countries'), default=0)
    team_members = models.PositiveIntegerField(_('Team Members'), default=0)
    years_experience = models.PositiveIntegerField(_('Years Experience'), default=0)

    class Meta:
        ordering = ['translations__name']
        verbose_name = _('Office')
        verbose_name_plural = _('Offices')

    def __str__(self):
        n = _any_translated_value(self, 'name') or '—'
        return f"{n}, {self.city}"

    def grouped_business_hours(self):
        existing = {bh.day: ('Closed' if bh.is_closed else f"{_fmt_time(bh.start_time)} - {_fmt_time(bh.end_time)}")
                    for bh in self.business_hours.all()}
        
        for code in WEEK_ORDER:
            existing.setdefault(code, 'Closed')

        ordered = [(code, existing[code]) for code in WEEK_ORDER]
        groups = []
        i = 0
        
        while i < len(ordered):
            start = i
            _, label = ordered[i]
            while i + 1 < len(ordered) and ordered[i + 1][1] == label:
                i += 1
            codes = [c for c, _ in ordered[start:i + 1]]
            if len(codes) == 1:
                days_str = str(DAY_LABELS[codes[0]])
            else:
                days_str = f"{DAY_LABELS[codes[0]]} - {DAY_LABELS[codes[-1]]}"
            groups.append({'days': days_str, 'hours': label})
            i += 1
        return groups


class OfficePhone(models.Model):
    office = models.ForeignKey(Office, on_delete=models.CASCADE, related_name='phones', verbose_name=_('Office'))
    label = models.CharField(_('Label'), max_length=50, blank=True, help_text=_('e.g., Main, EST line, IRST line'))
    number = models.CharField(_('Phone Number'), max_length=32)
    order = models.PositiveIntegerField(_('Order'), default=0)
    is_primary = models.BooleanField(_('Primary'), default=False)

    class Meta:
        ordering = ['office_id', 'order', 'id']
        verbose_name = _('Office Phone')
        verbose_name_plural = _('Office Phones')

    def __str__(self):
        return self.number

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_primary:
            OfficePhone.objects.filter(office=self.office, is_primary=True).exclude(pk=self.pk).update(is_primary=False)


class OfficeEmail(models.Model):
    office = models.ForeignKey(Office, on_delete=models.CASCADE, related_name='emails', verbose_name=_('Office'))
    label = models.CharField(_('Label'), max_length=50, blank=True, help_text=_('e.g., Info, Projects'))
    email = models.EmailField(_('Email'))
    order = models.PositiveIntegerField(_('Order'), default=0)
    is_primary = models.BooleanField(_('Primary'), default=False)

    class Meta:
        ordering = ['office_id', 'order', 'id']
        verbose_name = _('Office Email')
        verbose_name_plural = _('Office Emails')

    def __str__(self):
        return self.email

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_primary:
            OfficeEmail.objects.filter(office=self.office, is_primary=True).exclude(pk=self.pk).update(is_primary=False)


class BusinessHour(models.Model):
    DAYS_OF_WEEK = [
        ('MON', _('Monday')), ('TUE', _('Tuesday')), ('WED', _('Wednesday')),
        ('THU', _('Thursday')), ('FRI', _('Friday')), ('SAT', _('Saturday')), ('SUN', _('Sunday'))
    ]
    office = models.ForeignKey(Office, on_delete=models.CASCADE, related_name='business_hours', verbose_name=_('Office'))
    day = models.CharField(_('Day of Week'), max_length=3, choices=DAYS_OF_WEEK)
    is_closed = models.BooleanField(_('Closed'), default=False)
    start_time = models.TimeField(_('Opens at'), null=True, blank=True)
    end_time = models.TimeField(_('Closes at'), null=True, blank=True)

    class Meta:
        unique_together = ('office', 'day')
        ordering = ['office', 'day']

    def clean(self):
        if self.is_closed:
            self.start_time = None
            self.end_time = None
        else:
            if not self.start_time or not self.end_time:
                raise ValidationError(_("Start and end time are required when not closed."))
            if self.start_time >= self.end_time:
                raise ValidationError(_("Closing time must be after opening time."))

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def pretty(self):
        return _("Closed") if self.is_closed else f"{_fmt_time(self.start_time)} - {_fmt_time(self.end_time)}"

    def __str__(self):
        return f"{self.get_day_display()}: {self.pretty()}"
