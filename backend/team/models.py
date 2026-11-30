from django.db import models
from django.contrib.auth.models import User
from django.utils.translation import gettext_lazy as _
from parler.models import TranslatableModel, TranslatedFields


class TeamProfile(TranslatableModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='team_profile',
        limit_choices_to={'is_staff': True},
        verbose_name=_('User'),
    )

    translations = TranslatedFields(
        full_name=models.CharField(_("Full Name"), max_length=255, help_text=_("Public display name.")),
        job_title=models.CharField(_('Job Title'), max_length=100),
        specialty=models.CharField(_("Specialty"), max_length=255, blank=True),
        bio=models.TextField(_("Bio"), blank=True),
    )

    experience = models.PositiveIntegerField(
        _("Experience (Years)"),
        null=True,
        blank=True,
        help_text=_("Enter the total years of professional experience."),
    )
    profile_picture = models.ImageField(
        _('Profile Picture'),
        upload_to='team_profiles/',
        blank=True,
        null=True,
    )
    display_on_site = models.BooleanField(_('Display on site'), default=True)

    class Meta:
        verbose_name = _('Team Profile')
        verbose_name_plural = _('Team Profiles')

    def __str__(self):
        return self.safe_translation_getter('full_name', any_language=True) or self.user.username
