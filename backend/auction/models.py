from django.contrib.auth.models import AbstractUser
from django.db import models
from django.db.models import Q


class User(AbstractUser):
    role = models.CharField(max_length=16)
    full_name = models.CharField(max_length=120)


class Tournament(models.Model):
    organizer = models.ForeignKey(User, on_delete=models.PROTECT)
    name = models.CharField(max_length=120)
    team_budget = models.PositiveIntegerField()
    max_teams = models.PositiveIntegerField()
    max_players_per_team = models.PositiveIntegerField()
    default_base_price = models.PositiveIntegerField()
    status = models.CharField(max_length=16, default="registration")
    revision = models.PositiveIntegerField(default=0)


class Team(models.Model):
    tournament = models.ForeignKey(
        Tournament, related_name="teams", on_delete=models.CASCADE
    )
    owner = models.ForeignKey(User, on_delete=models.PROTECT)
    name = models.CharField(max_length=80)
    short_name = models.CharField(max_length=12)
    status = models.CharField(max_length=12, default="pending")

    class Meta:
        unique_together = (("tournament", "owner"), ("tournament", "name"))


class Player(models.Model):
    user = models.OneToOneField(User, on_delete=models.PROTECT)
    player_type = models.CharField(max_length=16)
    city = models.CharField(max_length=80)
    photo = models.BinaryField(null=True)
    stats = models.JSONField(default=dict)


class Entry(models.Model):
    tournament = models.ForeignKey(
        Tournament, related_name="entries", on_delete=models.CASCADE
    )
    player = models.ForeignKey(Player, on_delete=models.PROTECT)
    base_price = models.PositiveIntegerField()
    queue_position = models.PositiveIntegerField()
    status = models.CharField(max_length=16, default="waiting")
    sold_to_team = models.ForeignKey(Team, null=True, on_delete=models.PROTECT)
    sold_price = models.PositiveIntegerField(null=True)
    sold_at = models.DateTimeField(null=True)
    passes = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["queue_position", "id"]
        unique_together = (("tournament", "player"),)
        constraints = [
            models.UniqueConstraint(
                fields=["tournament"], condition=Q(status="current"), name="one_current"
            )
        ]


class Result(models.Model):
    tournament = models.ForeignKey(
        Tournament, related_name="results", on_delete=models.CASCADE
    )
    entry = models.ForeignKey(Entry, on_delete=models.CASCADE)
    previous_status = models.CharField(max_length=16, default="current")
    previous_position = models.PositiveIntegerField()
    previous_passes = models.PositiveIntegerField()
    successor = models.ForeignKey(
        Entry, related_name="+", null=True, on_delete=models.CASCADE
    )
    successor_status = models.CharField(max_length=16, blank=True)
