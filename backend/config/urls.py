from django.conf import settings
from django.http import FileResponse, Http404
from django.urls import include, path, re_path


def index(request):
    file = settings.WHITENOISE_ROOT / "index.html"
    if not file.exists():
        raise Http404("Build the frontend first")
    return FileResponse(file.open("rb"), content_type="text/html")


urlpatterns = [
    path("api/", include("auction.urls")),
    re_path(r"^(?!api/|assets/).*", index),
]
