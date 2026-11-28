from django.urls import path
from . import views

urlpatterns = [
    path("csrf/", views.csrf_view),
    path("register/", views.register_view),
    path("login/", views.login_view),
    path("logout/", views.logout_view),
    path("me/", views.me_view),
    path("profile/", views.profile_view),
    path("saved/", views.saved_jobs_view),
]
