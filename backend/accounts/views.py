from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from jobs.models import Job
from .models import SavedJob


def user_data(user):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    }


@api_view(["GET"])
@permission_classes([AllowAny])
@ensure_csrf_cookie
def csrf_view(request):
    return Response({"csrfToken": get_token(request)})


@api_view(["POST"])
@permission_classes([AllowAny])
def register_view(request):
    data = request.data
    username = str(data.get("username", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not username or not email or not password:
        return Response({"detail": "Username, email and password are required."}, status=status.HTTP_400_BAD_REQUEST)
    if len(username) > 150:
        return Response({"detail": "Username is too long."}, status=status.HTTP_400_BAD_REQUEST)

    User = get_user_model()
    if User.objects.filter(username__iexact=username).exists():
        return Response({"detail": "This username is already taken."}, status=status.HTTP_400_BAD_REQUEST)
    if User.objects.filter(email__iexact=email).exists():
        return Response({"detail": "An account with this email already exists."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        validate_password(password)
    except ValidationError as exc:
        return Response({"detail": exc.messages}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, email=email, password=password)
    login(request, user)
    request.session.set_expiry(60 * 60 * 24 * 30)
    return Response(user_data(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    identifier = str(request.data.get("identifier", request.data.get("username", ""))).strip()
    password = str(request.data.get("password", ""))
    if not identifier or not password:
        return Response({"detail": "Identifier and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    User = get_user_model()
    user = None
    try:
        account = User.objects.get(email__iexact=identifier) if "@" in identifier else User.objects.get(username__iexact=identifier)
        user = authenticate(request, username=account.username, password=password)
    except User.DoesNotExist:
        pass
    if user is None:
        return Response({"detail": "Invalid username/email or password."}, status=status.HTTP_401_UNAUTHORIZED)

    login(request, user)
    request.session.set_expiry(60 * 60 * 24 * 30)
    return Response(user_data(user))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({"detail": "Logged out."})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response(user_data(request.user))


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def profile_view(request):
    user = request.user
    first_name = str(request.data.get("first_name", user.first_name)).strip()
    last_name = str(request.data.get("last_name", user.last_name)).strip()
    email = str(request.data.get("email", user.email)).strip().lower()

    if len(first_name) > 150 or len(last_name) > 150:
        return Response({"detail": "Name is too long."}, status=status.HTTP_400_BAD_REQUEST)
    if email:
        if get_user_model().objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
            return Response({"detail": "An account with this email already exists."}, status=status.HTTP_400_BAD_REQUEST)

    user.first_name = first_name
    user.last_name = last_name
    user.email = email
    user.save(update_fields=["first_name", "last_name", "email"])
    return Response(user_data(user))


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def saved_jobs_view(request):
    if request.method == "GET":
        saved = SavedJob.objects.filter(user=request.user).select_related("job")
        return Response([
            {
                "id": item.job_id,
                "title": item.job.title,
                "slug": item.job.slug,
                "organization": item.job.organization,
                "last_date": item.job.last_date,
            }
            for item in saved
        ])

    slug = str(request.data.get("slug", "")).strip()
    if not slug:
        return Response({"detail": "Job slug is required."}, status=status.HTTP_400_BAD_REQUEST)

    try:
        job = Job.objects.get(slug=slug)
    except Job.DoesNotExist:
        return Response({"detail": "Job not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "POST":
        SavedJob.objects.get_or_create(user=request.user, job=job)
        return Response({"detail": "Job saved.", "slug": slug}, status=status.HTTP_201_CREATED)

    SavedJob.objects.filter(user=request.user, job=job).delete()
    return Response({"detail": "Job removed.", "slug": slug})
