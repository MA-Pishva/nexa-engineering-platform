from django.db import models
from django.utils.translation import gettext_lazy as _
from parler.models import TranslatableModel, TranslatedFields


class Tag(TranslatableModel):
    translations = TranslatedFields(
        tag_name=models.CharField(_("Tag Name"), max_length=100),
    )

    class Meta:
        verbose_name = _("Tag")
        verbose_name_plural = _("Tags")
        ordering = ["translations__tag_name"]

    def __str__(self):
        return self.safe_translation_getter("tag_name", any_language=True) or "—"


class Service(TranslatableModel):
    translations = TranslatedFields(
        title=models.CharField(_("Service Title"), max_length=200),
        description=models.TextField(_("Description"), blank=True),
    )

    image_url = models.ImageField(_("Image"), upload_to="services/", blank=True, null=True)
    tags = models.ManyToManyField(
        Tag,
        related_name="services",
        blank=True,
        verbose_name=_("Tags"),
    )

    class Meta:
        verbose_name = _("Service")
        verbose_name_plural = _("Services")
        ordering = ["translations__title"]

    def __str__(self):
        return self.safe_translation_getter("title", any_language=True) or "—"


class ServiceRequest(models.Model):
    class RequestStatus(models.TextChoices):
        PENDING = "PENDING", _("Pending")
        IN_PROGRESS = "IN_PROGRESS", _("In Progress")
        COMPLETED = "COMPLETED", _("Completed")
        CANCELLED = "CANCELLED", _("Cancelled")

    company = models.ForeignKey(
        "company.Company",
        on_delete=models.CASCADE,
        related_name="service_requests",
        verbose_name=_("Requesting Company"),
    )
    service = models.ForeignKey(
        Service,
        on_delete=models.PROTECT,
        related_name="service_requests",
        verbose_name=_("Requested Service"),
    )
    assigned_to = models.ForeignKey(
        "team.TeamProfile",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_requests",
        verbose_name=_("Assigned To"),
    )
    contact_full_name = models.CharField(_("Contact Full Name"), max_length=200)
    contact_job_title = models.CharField(_("Contact Job Title"), max_length=100, blank=True)
    details = models.TextField(_("Request Details"))
    status = models.CharField(
        _("Status"),
        max_length=20,
        choices=RequestStatus.choices,
        default=RequestStatus.PENDING,
    )
    submitted_at = models.DateTimeField(_("Submitted At"), auto_now_add=True)

    class Meta:
        verbose_name = _("Service Request")
        verbose_name_plural = _("Service Requests")
        ordering = ["-submitted_at"]

    def __str__(self):
        def safe(obj, field, placeholder):
            getter = getattr(obj, "safe_translation_getter", None)
            if getter:
                return getter(field, any_language=True) or placeholder
            return str(obj) or placeholder

        company_name = safe(self.company, "name", f"Company #{self.company_id}")
        service_title = safe(self.service, "title", f"Service #{self.service_id}")
        return f"Request from {company_name} for {service_title}"
