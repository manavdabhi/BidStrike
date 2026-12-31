from django.db.models import BooleanField, Case, Value, When
from django.utils import timezone

from .models import Result

BATTING = (
    "innings",
    "not_outs",
    "runs",
    "balls_faced",
    "highest_score",
    "fifties",
    "hundreds",
)
BOWLING = (
    "innings",
    "balls_bowled",
    "runs_conceded",
    "wickets",
    "best_wickets",
    "best_runs",
    "five_wicket_hauls",
)
TYPES = ("batsman", "bowler", "all_rounder", "wicket_keeper")


class Problem(Exception):
    def __init__(self, message, status=400):
        self.status = status
        super().__init__(message)


def number(data, name, minimum=0, maximum=999999999):
    value = data.get(name)
    if type(value) is not int or not minimum <= value <= maximum:
        raise Problem(
            f"{name.replace('_', ' ')} must be a whole number from {minimum} to {maximum}."
        )
    return value


def string(data, name, maximum):
    value = data.get(name)
    if not isinstance(value, str) or not value.strip() or len(value.strip()) > maximum:
        raise Problem(
            f"Enter a valid {name.replace('_', ' ')} (up to {maximum} characters)."
        )
    return value.strip()


def player_stats(data, kind):
    stats = {key: number(data, key) for key in ("matches", "catches", "stumpings")}
    for group, keys, needed in (
        ("batting", BATTING, kind != "bowler"),
        ("bowling", BOWLING, kind in ("bowler", "all_rounder")),
    ):
        if needed:
            values = data.get(group, {})
            if not isinstance(values, dict):
                raise Problem(f"Invalid {group} stats.")
            stats[group] = {key: number(values, key) for key in keys}
    if (
        "batting" in stats
        and stats["batting"]["not_outs"] > stats["batting"]["innings"]
    ):
        raise Problem("Not outs cannot exceed innings.")
    return stats


def ratio(a, b, places):
    return round(a / b, places) if b else None


def player_data(player):
    data = dict(
        player.stats,
        id=player.id,
        full_name=player.user.full_name,
        city=player.city,
        player_type=player.player_type,
        photo=f"/api/players/{player.id}/photo" if player.has_photo else None,
    )
    if b := data.get("batting"):
        data["batting"] = dict(
            b,
            average=ratio(b["runs"], b["innings"] - b["not_outs"], 1),
            strike_rate=ratio(b["runs"] * 100, b["balls_faced"], 1),
        )
    if b := data.get("bowling"):
        balls = b["balls_bowled"]
        data["bowling"] = dict(
            b,
            overs=f"{balls // 6}.{balls % 6}",
            best_figures=f"{b['best_wickets']}/{b['best_runs']}",
            average=ratio(b["runs_conceded"], b["wickets"], 1),
            economy=ratio(b["runs_conceded"] * 6, balls, 2),
        )
    return data


def tournament_data(t):
    return {
        k: getattr(t, k)
        for k in (
            "id",
            "name",
            "status",
            "max_teams",
            "max_players_per_team",
            "team_budget",
            "default_base_price",
        )
    }


def snapshot(t):
    entries = []
    for e in (
        t.entries.select_related("player__user")
        .defer("player__photo")
        .annotate(
            has_photo=Case(
                When(player__photo__isnull=False, then=Value(True)),
                default=Value(False),
                output_field=BooleanField(),
            )
        )
    ):
        e.player.has_photo = e.has_photo
        row = {
            k: getattr(e, k)
            for k in (
                "id",
                "status",
                "queue_position",
                "base_price",
                "sold_to_team_id",
                "sold_price",
                "player_id",
                "passes",
            )
        }
        entries.append(dict(row, player=player_data(e.player)))
    teams = []
    for team in t.teams.select_related("owner").order_by("id"):
        bought = [e for e in entries if e["sold_to_team_id"] == team.id]
        spent = sum(e["sold_price"] for e in bought)
        teams.append(
            {
                "id": team.id,
                "name": team.name,
                "short_name": team.short_name,
                "status": team.status,
                "logo": None,
                "owner_name": team.owner.full_name,
                "owner_id": team.owner_id,
                "spent": spent,
                "player_count": len(bought),
                "remaining_budget": t.team_budget - spent,
            }
        )
    result = t.results.order_by("-id").first()
    last = None
    if result:
        entry = next(e for e in entries if e["id"] == result.entry_id)
        last = {
            "entry": entry,
            "team": next(
                (team for team in teams if team["id"] == entry["sold_to_team_id"]), None
            ),
            "price": entry["sold_price"],
        }
    return {
        "tournament": tournament_data(t),
        "revision": t.revision,
        "entries": entries,
        "teams": teams,
        "current": next((e for e in entries if e["status"] == "current"), None),
        "queue": [e for e in entries if e["status"] in ("waiting", "unsold")],
        "lastResult": last,
        "canUndo": bool(
            last
            and not (
                t.status == "completed"
                and any(e["status"] == "available" for e in entries)
            )
        ),
    }


def advance(t, action, data, owner=None):
    if number(data, "revision") != t.revision:
        raise Problem(
            "Someone else already recorded a change. Review the current player.", 409
        )
    if action == "close":
        if t.status != "base_sales":
            raise Problem("Finish both rounds before closing.", 409)
        t.status = "completed"
    elif action == "undo":
        result = t.results.order_by("-id").first()
        if (
            not result
            or t.status == "completed"
            and t.entries.filter(status="available").exists()
        ):
            raise Problem("There is no result to undo.", 409)
        if result.successor_id:
            t.entries.filter(pk=result.successor_id).update(
                status=result.successor_status
            )
        t.entries.filter(pk=result.entry_id).update(
            status=result.previous_status,
            queue_position=result.previous_position,
            passes=result.previous_passes,
            sold_to_team=None,
            sold_price=None,
            sold_at=None,
        )
        result.delete()
        t.status = (
            "base_sales" if result.previous_status == "available" else "auction_live"
        )
    else:
        base_sale = action == "buy"
        if base_sale:
            if t.status != "base_sales":
                raise Problem("Base-price sales are closed.", 409)
            current = t.entries.filter(
                status="available", pk=number(data, "entry_id", 1)
            ).first()
        else:
            current = t.entries.filter(status="current").first()
        if not current or current.id != number(data, "entry_id", 1):
            raise Problem("This player is no longer current.", 409)
        result = Result(
            tournament=t,
            entry=current,
            previous_status=current.status,
            previous_position=current.queue_position,
            previous_passes=current.passes,
        )
        if action in ("sell", "buy"):
            team = t.teams.filter(
                pk=number(data, "team_id", 1), status="approved"
            ).first()
            if not team:
                raise Problem("Choose an approved team.")
            if owner and team.owner_id != owner.id:
                raise Problem("Choose your own team.", 403)
            prices = list(
                t.entries.filter(sold_to_team=team).values_list("sold_price", flat=True)
            )
            if len(prices) >= t.max_players_per_team:
                raise Problem("This squad is full.")
            price = (
                current.base_price
                if base_sale
                else number(data, "price", current.base_price, t.team_budget)
            )
            if price > t.team_budget - sum(prices):
                raise Problem("The price exceeds the remaining budget.")
            (
                current.status,
                current.sold_to_team,
                current.sold_price,
                current.sold_at,
            ) = "sold", team, price, timezone.now()
        else:
            current.passes += 1
            current.status = "available" if current.passes >= 2 else "unsold"
            current.queue_position = (
                t.entries.order_by("-queue_position").first().queue_position + 1
            )
        current.save()
        successor = t.entries.filter(status__in=["waiting", "unsold"]).first()
        if successor:
            result.successor, result.successor_status = successor, successor.status
            successor.status = "current"
            successor.save(update_fields=["status"])
        else:
            t.status = (
                "base_sales"
                if t.entries.filter(status="available").exists()
                else "completed"
            )
        result.save()
    t.revision += 1
    t.save(update_fields=["status", "revision"])
