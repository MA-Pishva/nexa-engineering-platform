from django.db import models
from django.utils.translation import gettext_lazy as _
from parler.models import TranslatableModel, TranslatedFields


class Project(TranslatableModel):
    service = models.ForeignKey(
        'services.Service',
        on_delete=models.PROTECT,
        verbose_name=_('Related Service')
    )

    translations = TranslatedFields(
        title=models.CharField(_('Project Title'), max_length=200),
        category=models.CharField(_('Category'), max_length=100),
        location=models.CharField(_('Location'), max_length=255),
        description=models.TextField(_('Description')),
        client=models.CharField(_('Client'), max_length=255, blank=True),  # translated
    )

    project_value = models.CharField(_('Project Value'), max_length=100, blank=True)
    duration = models.CharField(_('Project Duration'), max_length=100, blank=True)
    start_date = models.DateField(_('Start Date'), null=True, blank=True)
    completion_date = models.DateField(_('Completion Date'), null=True, blank=True)

    class Meta:
        verbose_name = _('Project')
        verbose_name_plural = _('Projects')
        ordering = ['-completion_date']

    def __str__(self):
        return self.safe_translation_getter('title', any_language=True) or '—'


class ProjectImage(TranslatableModel):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='images',
        verbose_name=_('Project')
    )
    image = models.ImageField(_('Image'), upload_to='project_images/')

    translations = TranslatedFields(
        alt_text=models.CharField(_('Alt Text'), max_length=255, blank=True),
    )

    def __str__(self):
        return f"Image for {self.project}"


class ProjectChallenge(TranslatableModel):
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE,
        related_name='challenges', verbose_name=_('Project')
    )
    translations = TranslatedFields(
        description=models.TextField(_('Challenge Description')),
    )

    def __str__(self):
        return f"Challenge for {self.project}"


class ProjectSolution(TranslatableModel):
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE,
        related_name='solutions', verbose_name=_('Project')
    )
    translations = TranslatedFields(
        description=models.TextField(_('Solution Description')),
    )

    def __str__(self):
        return f"Solution for {self.project}"


class ProjectTechnology(TranslatableModel):
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE,
        related_name='technologies', verbose_name=_('Project')
    )
    translations = TranslatedFields(
        name=models.CharField(_('Technology Name'), max_length=100),
    )

    def __str__(self):
        return self.safe_translation_getter('name', any_language=True) or '—'


class ProjectResult(TranslatableModel):
    project = models.ForeignKey(
        Project, on_delete=models.CASCADE,
        related_name='results', verbose_name=_('Project')
    )
    translations = TranslatedFields(
        description=models.TextField(_('Result Description')),
    )

    def __str__(self):
        return f"Result for {self.project}"
