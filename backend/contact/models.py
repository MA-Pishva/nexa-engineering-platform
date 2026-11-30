from django.db import models
from django.utils.translation import gettext_lazy as _
from parler.models import TranslatableModel, TranslatedFields


class ContactSubmission(models.Model):
    class Status(models.TextChoices):
        NEW = 'NEW', _('New')
        IN_PROGRESS = 'IN_PROGRESS', _('In Progress')
        RESOLVED = 'RESOLVED', _('Resolved')

    name = models.CharField(_("Sender's Name"), max_length=255)
    email = models.EmailField(_("Sender's Email"))
    message = models.TextField(_("Message Text"))
    status = models.CharField(
        _("Status"),
        max_length=20,
        choices=Status.choices,
        default=Status.NEW
    )
    submitted_at = models.DateTimeField(_("Submission Time"), auto_now_add=True)

    class Meta:
        verbose_name = _("Contact Submission")
        verbose_name_plural = _("Contact Submissions")
        ordering = ['-submitted_at']

    def __str__(self):
        return f"Message from {self.name} on {self.submitted_at.strftime('%Y-%m-%d')}"


class ContactPageContent(TranslatableModel):
    is_active = models.BooleanField(_("Active"), default=True)
    translations = TranslatedFields(
        page_title=models.CharField(_("Page Title"), max_length=200, blank=True),
        intro=models.TextField(_("Intro Text"), blank=True),
        success_message=models.TextField(_("Success Message (after submit)"), blank=True),
    )

    class Meta:
        verbose_name = _("Contact Page Content")
        verbose_name_plural = _("Contact Page Contents")
        ordering = ['-id']

    def __str__(self):
        return self.safe_translation_getter('page_title', any_language=True) or f"Contact Content #{self.pk}"
