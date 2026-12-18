"""Serve only the requesting job seeker's most recent saved CV."""
from pathlib import PurePosixPath

from django.http import FileResponse, Http404
from django.utils.cache import add_never_cache_headers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from .models import JobSeekerApplication

MAX_CV_BYTES = 5 * 1024 * 1024
TYPES = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def own_cv(request):
    if request.user.role != "job_seeker":
        raise PermissionDenied()
    application = (
        JobSeekerApplication.objects.filter(applicant__user_id=request.user.pk)
        .exclude(resume="")
        .order_by("-applied_at", "-pk")
        .only("resume")
        .first()
    )
    if not application or not application.resume:
        raise Http404
    stored = application.resume
    ext = PurePosixPath(stored.name).suffix.lower()
    if ext not in TYPES:
        raise Http404
    try:
        size = stored.size
        if not 0 < size <= MAX_CV_BYTES:
            raise Http404
        handle = stored.open("rb")
    except (OSError, ValueError):
        raise Http404 from None
    response = FileResponse(handle, as_attachment=True, filename=f"resume{ext}", content_type=TYPES[ext])
    add_never_cache_headers(response)
    response["X-Content-Type-Options"] = "nosniff"
    return response
