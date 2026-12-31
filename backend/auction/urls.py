from django.urls import path, re_path

from . import views

urlpatterns = [
    path("players/<int:player_id>/photo", views.photo),
    path("me", views.me),
    re_path(r"^(?P<action>login|register|logout)$", views.account),
    path("tournaments", views.tournaments),
    path("tournaments/<int:tid>", views.edit),
    path("teams/<int:team_id>", views.approve),
    re_path(r"^tournaments/(?P<tid>\d+)/(?P<kind>teams|players)$", views.participants),
    path("tournaments/<int:tid>/auction", views.auction),
    re_path(
        r"^tournaments/(?P<tid>\d+)/auction/(?P<verb>sell|unsold|undo|buy|close)$",
        views.action,
    ),
]
