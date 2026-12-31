import json
from functools import wraps

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods

from .domain import (
    TYPES,
    Problem,
    advance,
    number,
    player_stats,
    snapshot,
    string,
    tournament_data,
)
from .models import Entry, Player, Team, Tournament, User
from .photos import portrait


def endpoint(methods, public=False):
    def decorate(fn):
        @require_http_methods(methods)
        @wraps(fn)
        def handle(request, **kwargs):
            if not public and not request.user.is_authenticated:
                return JsonResponse({"error": "Please sign in."}, status=401)
            try:
                data = json.loads(request.body or "{}")
                if not isinstance(data, dict):
                    raise Problem("Expected a JSON object.")
                with transaction.atomic():
                    result = fn(request, data, **kwargs)
                response = JsonResponse(result)
                response["Cache-Control"] = "no-store"
                return response
            except (ValueError, UnicodeError):
                return JsonResponse({"error": "Invalid JSON."}, status=400)
            except Problem as exc:
                return JsonResponse({"error": str(exc)}, status=exc.status)
            except ValidationError as exc:
                return JsonResponse({"error": " ".join(exc.messages)}, status=400)
            except IntegrityError:
                return JsonResponse(
                    {"error": "A matching registration already exists."}, status=409
                )

        return handle

    return decorate


def identity(r):
    return {
        "user": {"id": r.user.id, "full_name": r.user.full_name, "role": r.user.role}
        if r.user.is_authenticated
        else None,
        "csrf": get_token(r),
    }


@endpoint(["GET"], public=True)
def me(r, data):
    return identity(r)


@endpoint(["POST"], public=True)
def account(r, data, action):
    if action == "logout":
        logout(r)
        return identity(r)
    email = string(data, "email", 150).casefold()
    validate_email(email)
    password = data.get("password")
    if not isinstance(password, str) or len(password) > 256:
        raise Problem("Invalid password.")
    if action == "register":
        role = data.get("role")
        if role not in ("organizer", "team_owner", "player"):
            raise Problem("Choose a role.")
        user = User(
            username=email,
            email=email,
            role=role,
            full_name=string(data, "full_name", 120),
        )
        validate_password(password, user)
        user.set_password(password)
        user.save()
    else:
        user = authenticate(r, username=email, password=password)
        if user is None:
            raise Problem("Email or password is incorrect.", 401)
    login(r, user)
    return identity(r)


def owns(r, t):
    if t.organizer_id != r.user.id:
        raise Problem("Only this tournament's organiser can do that.", 403)


def registration(t):
    if t.status != "registration":
        raise Problem("Registration has closed.", 409)


def member(r, t):
    if not (
        t.organizer_id == r.user.id
        or t.teams.filter(owner=r.user).exists()
        or t.entries.filter(player__user=r.user).exists()
    ):
        raise Problem("Register for this tournament first.", 403)


def limits(t, data):
    t.name = string(data, "name", 120)
    t.max_teams = number(data, "max_teams", 1, 512)
    t.team_budget = number(data, "team_budget", 1)
    t.max_players_per_team = number(data, "max_players_per_team", 1, 500)
    t.default_base_price = number(data, "default_base_price", 1, t.team_budget)


@endpoint(["GET", "POST"])
def tournaments(r, data):
    if r.method == "POST":
        if r.user.role != "organizer":
            raise Problem("An organiser account is required.", 403)
        t = Tournament(organizer=r.user)
        limits(t, data)
        t.save()
        return tournament_data(t)
    rows = []
    for t in Tournament.objects.order_by("id"):
        mine = t.organizer_id == r.user.id
        joined = (
            mine
            or t.teams.filter(owner=r.user).exists()
            or t.entries.filter(player__user=r.user).exists()
        )
        if joined or (t.status == "registration" and r.user.role != "organizer"):
            rows.append(dict(tournament_data(t), joined=joined))
    return {"tournaments": rows}


@endpoint(["PATCH"])
def edit(r, data, tid):
    t = get_object_or_404(Tournament, pk=tid)
    owns(r, t)
    registration(t)
    if data.get("status") == "auction_live":
        first = t.entries.first()
        if not first or not t.teams.filter(status="approved").exists():
            raise Problem("At least one player and one approved team are required.")
        first.status = "current"
        first.save()
        t.status = "auction_live"
    else:
        limits(t, {**tournament_data(t), **data})
        if t.teams.filter(status="approved").count() > t.max_teams:
            raise Problem("The limit is below the approved team count.")
        t.entries.update(base_price=t.default_base_price)
    t.revision += 1
    t.save()
    return snapshot(t)


@endpoint(["GET", "POST"])
def participants(r, data, tid, kind):
    t = get_object_or_404(Tournament, pk=tid)
    if r.method == "GET":
        member(r, t)
        state = snapshot(t)
        return {
            kind: state["teams"]
            if kind == "teams"
            else [e["player"] for e in state["entries"]]
        }
    registration(t)
    if kind == "teams":
        if r.user.role != "team_owner":
            raise Problem("A team owner account is required.", 403)
        Team.objects.create(
            tournament=t,
            owner=r.user,
            name=string(data, "name", 80),
            short_name=string(data, "short_name", 12),
        )
    else:
        if r.user.role != "player":
            raise Problem("A player account is required.", 403)
        player = Player.objects.filter(user=r.user).first()
        if not player:
            kind_value = data.get("player_type")
            if kind_value not in TYPES:
                raise Problem("Choose a player type.")
            player = Player.objects.create(
                user=r.user,
                player_type=kind_value,
                city=string(data, "city", 80),
                photo=portrait(data.get("photo")),
                stats=player_stats(data, kind_value),
            )
        Entry.objects.create(
            tournament=t,
            player=player,
            base_price=t.default_base_price,
            queue_position=t.entries.count() + 1,
        )
    t.revision += 1
    t.save(update_fields=["revision"])
    return {"joined": True}


@endpoint(["PATCH"])
def approve(r, data, team_id):
    team = get_object_or_404(Team.objects.select_related("tournament"), pk=team_id)
    t = team.tournament
    owns(r, t)
    registration(t)
    status = data.get("status")
    if status not in ("approved", "rejected"):
        raise Problem("Choose approve or reject.")
    if (
        status == "approved"
        and t.teams.filter(status=status).exclude(pk=team.id).count() >= t.max_teams
    ):
        raise Problem("The tournament already has its maximum teams.")
    team.status = status
    team.save()
    t.revision += 1
    t.save(update_fields=["revision"])
    return snapshot(t)


@endpoint(["GET"])
def auction(r, data, tid):
    t = get_object_or_404(Tournament, pk=tid)
    member(r, t)
    return snapshot(t)


@endpoint(["POST"])
def action(r, data, tid, verb):
    t = get_object_or_404(Tournament, pk=tid)
    owner = r.user if verb == "buy" and r.user.role == "team_owner" else None
    if owner is None:
        owns(r, t)
    advance(t, verb, data, owner)
    return snapshot(t)


@require_http_methods(["GET"])
def photo(request, player_id):
    from django.http import HttpResponse

    if not request.user.is_authenticated:
        return HttpResponse(status=401)
    player = get_object_or_404(Player, pk=player_id)
    for entry in player.entry_set.select_related("tournament"):
        try:
            member(request, entry.tournament)
        except Problem:
            continue
        if player.photo:
            return HttpResponse(
                bytes(player.photo),
                content_type="image/webp",
                headers={"Cache-Control": "private, max-age=60"},
            )
    return HttpResponse(status=404)
