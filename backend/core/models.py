from django.db import models
from django.utils.translation import gettext_lazy as _
from parler.models import TranslatableModel, TranslatedFields


class SlideshowSlide(TranslatableModel):
    translations = TranslatedFields(
        title=models.CharField(_("Title"), max_length=255),
        subtitle=models.CharField(_("Subtitle"), max_length=255, blank=True),
    )
    image = models.ImageField(_("Image"), upload_to='slideshow/')
    link = models.URLField(_("Link"), max_length=255, blank=True)
    display_order = models.PositiveIntegerField(_("Display Order"), default=0)
    is_active = models.BooleanField(_("Is Active"), default=True)

    class Meta:
        verbose_name = _("Slideshow Slide")
        verbose_name_plural = _("Slideshow Slides")
        ordering = ['display_order', 'translations__title']

    def __str__(self):
        return self.safe_translation_getter('title', any_language=True) or '—'


class CompanyValue(TranslatableModel):
    icon = models.CharField(_("Icon Class Name"), max_length=100, help_text=_("e.g., ri-lightbulb-line"))
    display_order = models.PositiveIntegerField(_("Display Order"), default=0)
    translations = TranslatedFields(
        title=models.CharField(_("Title"), max_length=255),
        description=models.TextField(_("Description")),
    )

    class Meta:
        verbose_name = _("Company Value")
        verbose_name_plural = _("Company Values")
        ordering = ['display_order', 'translations__title']

    def __str__(self):
        return self.safe_translation_getter('title', any_language=True) or '—'
