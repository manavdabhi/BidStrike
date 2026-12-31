import os

from django.test import Client, TestCase, override_settings

from .models import Entry, User


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class AuctionFlow(TestCase):
    def account(self, role, index):
        client = Client(enforce_csrf_checks=True)
        token = client.get("/api/me").json()["csrf"]
        email = f"{role}{index}@example.org"
        data = {
            "full_name": f"{role} {index}",
            "email": email,
            "password": "Practice-only-73!",
            "role": role,
        }
        result = client.post(
            "/api/register",
            data,
            content_type="application/json",
            HTTP_X_CSRFTOKEN=token,
        )
        self.assertEqual(result.status_code, 200, result.content)
        self.assertTrue(User.objects.get(email=email).check_password(data["password"]))
        client.defaults["HTTP_X_CSRFTOKEN"] = result.json()["csrf"]
        return client

    def send(self, client, path, body, expected=200, method="post"):
        res = getattr(client, method)(
            "/api/" + path, body, content_type="application/json"
        )
        self.assertEqual(res.status_code, expected, res.content)
        return res.json()

    def setup_event(self, teams, players, squad=15):
        self.org = self.account("organizer", 0)
        t = self.send(
            self.org,
            "tournaments",
            {
                "name": "Practice cup",
                "max_teams": teams,
                "team_budget": 1000,
                "max_players_per_team": squad,
                "default_base_price": 10,
            },
        )
        self.path = f"tournaments/{t['id']}"
        self.owners = []
        for i in range(teams):
            client = self.account("team_owner", i)
            self.send(
                client,
                self.path + "/teams",
                {"name": f"Team {i}", "short_name": f"T{i}"},
            )
            team = self.org.get("/api/" + self.path + "/teams").json()["teams"][-1]
            self.send(
                self.org, f"teams/{team['id']}", {"status": "approved"}, method="patch"
            )
            self.owners.append((client, team["id"]))
        for i in range(players):
            self.player = self.account("player", i)
            self.send(
                self.player,
                self.path + "/players",
                {
                    "city": "Pune",
                    "player_type": "batsman",
                    "matches": 0,
                    "catches": 0,
                    "stumpings": 0,
                    "batting": dict.fromkeys(
                        (
                            "innings",
                            "not_outs",
                            "runs",
                            "balls_faced",
                            "highest_score",
                            "fifties",
                            "hundreds",
                        ),
                        0,
                    ),
                },
            )
        self.state = self.send(
            self.org, self.path, {"status": "auction_live"}, method="patch"
        )

    def act(self, verb, client=None, expected=200, **body):
        payload = {"revision": self.state["revision"], **body}
        if self.state["current"]:
            payload.setdefault("entry_id", self.state["current"]["id"])
        result = self.send(
            client or self.org, self.path + "/auction/" + verb, payload, expected
        )
        if expected == 200:
            self.state = result

    def test_practice_tournament(self):
        teams, players = (
            int(os.getenv("PRACTICE_TEAMS", "8")),
            int(os.getenv("PRACTICE_PLAYERS", "80")),
        )
        self.setup_event(teams, players, squad=(players + teams - 1) // teams + 1)
        for i in range(players - 1):
            self.act("sell", team_id=self.owners[i % teams][1], price=11)
        entry = self.state["current"]["id"]
        self.act("unsold")
        self.act("unsold")
        self.assertEqual(self.state["tournament"]["status"], "base_sales")
        owner, team = self.owners[-1]
        self.act("buy", owner, entry_id=entry, team_id=team)
        final = self.player.get("/api/" + self.path + "/auction").json()
        self.assertEqual(final["tournament"]["status"], "completed")
        self.assertEqual(
            sum(t["spent"] for t in final["teams"]), (players - 1) * 11 + 10
        )
        self.assertEqual(sum(t["player_count"] for t in final["teams"]), players)

    def test_permissions_bounds_and_undo(self):
        self.setup_event(2, 2, squad=1)
        owner, team = self.owners[0]
        self.act("sell", owner, 403, team_id=team, price=10)
        for invalid in (9, "10", True, 1001):
            self.act("sell", expected=400, team_id=team, price=invalid)
        first = self.state["current"]
        self.act("sell", team_id=team, price=900)
        self.act("sell", expected=409, entry_id=first["id"], team_id=team, price=10)
        self.act("sell", expected=400, team_id=team, price=10)
        self.act("undo")
        self.assertEqual(self.state["current"], first)
        self.assertEqual(self.state["teams"][0]["spent"], 0)
        self.act("sell", team_id=team, price=900)
        self.act("unsold")
        self.act("unsold")
        self.act("undo")
        self.assertEqual(self.state["current"]["passes"], 1)
        self.act("unsold")
        entry = self.state["entries"][-1]["id"]
        self.act("buy", owner, 403, team_id=self.owners[1][1], entry_id=entry)
        self.act("buy", owner, 400, team_id=team, entry_id=entry)
        self.act("buy", self.player, 403, team_id=team, entry_id=entry)
        self.act(
            "buy", self.owners[1][0], team_id=self.owners[1][1], entry_id=entry, price=1
        )
        self.assertEqual(self.state["lastResult"]["price"], 10)
        self.act("undo")
        self.act("close")
        self.assertEqual(self.state["tournament"]["status"], "completed")

    def test_stale_revision_and_budget(self):
        self.setup_event(1, 2)
        rev = self.state["revision"]
        self.act("sell", team_id=1, price=999)
        self.act("unsold", expected=409, revision=rev)
        self.act("sell", expected=400, team_id=1, price=10)
        self.assertEqual(Entry.objects.filter(status="current").count(), 1)
        outsider = self.account("organizer", 2)
        self.assertEqual(
            outsider.get("/api/" + self.path + "/auction").status_code, 403
        )
        self.assertEqual(
            Client().get("/api/" + self.path + "/auction").status_code, 401
        )
        self.assertEqual(
            Client(enforce_csrf_checks=True).post("/api/logout").status_code, 403
        )

    def test_session_login_logout_and_photo(self):
        import base64
        from io import BytesIO

        from PIL import Image

        self.setup_event(1, 1)
        client = self.account("player", 42)
        self.send(client, "logout", {})
        self.assertIsNone(client.get("/api/me").json()["user"])
        client.defaults["HTTP_X_CSRFTOKEN"] = client.get("/api/me").json()["csrf"]
        self.send(
            client,
            "login",
            {"email": "player42@example.org", "password": "incorrect"},
            401,
        )
        result = self.send(
            client,
            "login",
            {"email": "player42@example.org", "password": "Practice-only-73!"},
        )
        client.defaults["HTTP_X_CSRFTOKEN"] = result["csrf"]
        t = self.send(
            self.org,
            "tournaments",
            {
                "name": "Photo cup",
                "max_teams": 2,
                "team_budget": 100,
                "max_players_per_team": 2,
                "default_base_price": 10,
            },
        )
        path = f"tournaments/{t['id']}"
        buf = BytesIO()
        Image.new("RGB", (12, 12)).save(buf, "PNG")
        data = {
            "city": "Pune",
            "player_type": "bowler",
            "matches": 1,
            "catches": 0,
            "stumpings": 0,
            "bowling": dict.fromkeys(
                (
                    "innings",
                    "balls_bowled",
                    "runs_conceded",
                    "wickets",
                    "best_wickets",
                    "best_runs",
                    "five_wicket_hauls",
                ),
                0,
            ),
        }
        self.send(client, path + "/players", dict(data, photo="invalid"), 400)
        self.send(
            client,
            path + "/players",
            dict(data, photo=base64.b64encode(buf.getvalue()).decode()),
        )
        photo = client.get("/api/" + path + "/players").json()["players"][0]["photo"]
        self.assertEqual(self.org.get(photo)["Content-Type"], "image/webp")
        self.assertEqual(self.player.get(photo).status_code, 404)
        self.assertEqual(Client().get(photo).status_code, 401)
