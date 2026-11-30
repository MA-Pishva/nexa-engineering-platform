from django.contrib import admin
from django.urls import path, include
from django.conf.urls.i18n import i18n_patterns
from django.conf.urls.static import static
import debug_toolbar
from . import settings

admin.site.site_title = 'NEP'
admin.site.site_header = 'Nexa Engineering'
admin.site.index_title = 'Admin Panel'

urlpatterns = [
    path('admin/', admin.site.urls),
    path('i18n/', include('django.conf.urls.i18n'))
]

urlpatterns += i18n_patterns(
    path('team/', include('team.urls')),
    path('services/', include('services.urls')),
    path('projects/', include('projects.urls')),
    path('core/', include('core.urls')),
    path('company/', include('company.urls')),
    path('contact/', include('contact.urls'))
)

if settings.DEBUG:
    urlpatterns += [
        path('__debug__/', include(debug_toolbar.urls)),
    ] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
