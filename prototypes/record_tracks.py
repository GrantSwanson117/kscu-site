"""
Records every song KSCU plays, for the playlist archive at kscu.org/playlists/.

The station API (kscuapi.org/tracks/recent) only remembers the last 10 songs (about 30-50 minutes of radio), so this
runs every 10 minutes (the "Record KSCU playlists" GitHub Action) and adds any new songs to one file per day.

Usage (from the repo root):
    python3 prototypes/record_tracks.py <data folder>          # normally the checked-out `playlist-data` branch

Writes, inside the data folder:
    days/YYYY-MM-DD.json   one Pacific-time day: {"date", "tracks": [...], "gaps": [...]}, oldest song first
    index.json             {"updated", "first", "days": {"YYYY-MM-DD": song count, ...}}

Each song: {"t": played at (UTC, ISO), "n": title, "a": artists, "s": Spotify track id, "i": cover image id,
            "y": release year, "show": show on air at that moment, "dj": its DJ}
The show comes from the station API's schedule at the time the song is recorded, so old days keep the show that was
really on air even after the schedule changes next quarter.

Safe to run on a schedule:
  - nothing is ever deleted: songs are only added, matched by play time + Spotify id
  - if the API is down or returns something unexpected, nothing is written and the script exits with an error
  - if a run comes so late that songs fell off the API's list of 10, that stretch is saved as a gap, so the page can
    say "a few songs weren't recorded" instead of pretending nothing played
  - if nothing new played, no file changes (so the Action makes no commit)
"""
import json, re, sys, urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

API = "https://kscuapi.org"
TZ = ZoneInfo("America/Los_Angeles")
UA = "KSCU playlist recorder (github.com/GrantSwanson117/kscu-site)"
DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
IMG = re.compile(r"^https://i\.scdn\.co/image/([0-9a-f]{20,64})$")
SPOTIFY_ID = re.compile(r"^[0-9A-Za-z]{22}$")


def get_json(path):
    req = urllib.request.Request(API + path, headers={"User-Agent": UA, "Origin": "https://kscu.org",
                                                      "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def parse_time(s):
    t = datetime.fromisoformat(s.replace("Z", "+00:00"))
    if t.tzinfo is None:
        raise ValueError(f"time without a timezone: {s}")
    return t.astimezone(timezone.utc)


def iso(t):
    return t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def show_at(schedule, t):
    """The show on air at UTC time t, from the weekly schedule (Pacific wall-clock minutes)."""
    local = t.astimezone(TZ)
    minute = local.hour * 60 + local.minute
    today = DAYS[local.weekday()]
    yesterday = DAYS[(local.weekday() - 1) % 7]
    for s in schedule:
        start, end = s.get("start_time"), s.get("end_time")
        if not isinstance(start, int) or not isinstance(end, int) or not s.get("show_title"):
            continue
        if end > start:  # same day, e.g. 480-540
            if s.get("day") == today and start <= minute < end:
                return s
        else:  # crosses midnight, e.g. 1380-60
            if (s.get("day") == today and minute >= start) or (s.get("day") == yesterday and minute < end):
                return s
    return None


def clean(track, schedule):
    t = parse_time(track["played_at"])
    name, artists = str(track.get("name") or "").strip(), str(track.get("artists") or "").strip()
    if not name:
        raise ValueError("a song without a title")
    out = {"t": iso(t), "n": name[:300], "a": artists[:300]}
    sid = str(track.get("id") or "")
    if SPOTIFY_ID.match(sid):
        out["s"] = sid
    m = IMG.match(str(track.get("image") or ""))
    if m:
        out["i"] = m.group(1)
    year = str(track.get("release_date") or "")[:4]
    if year.isdigit():
        out["y"] = int(year)
    show = show_at(schedule, t) if schedule else None
    if show:
        out["show"] = str(show["show_title"]).strip()[:200]
        if show.get("dj_name"):
            out["dj"] = str(show["dj_name"]).strip()[:200]
    return out, t


def key(track):
    return (track["t"], track.get("s") or track["n"])


def load(path, default):
    return json.loads(path.read_text()) if path.exists() else default


def main(folder):
    root = Path(folder)
    days_dir = root / "days"
    days_dir.mkdir(parents=True, exist_ok=True)

    try:
        recent = get_json("/tracks/recent")
        if not isinstance(recent, list) or not recent or not all(isinstance(x, dict) and x.get("played_at") for x in recent):
            raise ValueError("the API didn't return a list of songs")
    except Exception as e:
        sys.exit(f"couldn't read the station's recent songs, nothing written: {e}")
    try:
        schedule = get_json("/schedule")
        if not isinstance(schedule, list):
            raise ValueError("not a list")
    except Exception as e:  # songs still get recorded, just without the show name
        print(f"warning: couldn't read the schedule ({e}); recording songs without show names")
        schedule = []

    fresh = []
    now = datetime.now(timezone.utc)
    for track in recent:
        try:
            song, t = clean(track, schedule)
        except Exception as e:
            print(f"skipping a song the API sent in an unexpected shape: {e}")
            continue
        if t > now + timedelta(minutes=10):  # clock nonsense
            print(f"skipping a song dated in the future: {song['t']}")
            continue
        fresh.append(song)
    if not fresh:
        sys.exit("the API's songs were all unusable, nothing written")
    fresh.sort(key=lambda s: s["t"])

    index = load(root / "index.json", {"days": {}})
    last_seen = index.get("last")  # newest play time recorded so far

    # which day files the new songs land in
    by_day = {}
    for s in fresh:
        day = parse_time(s["t"]).astimezone(TZ).strftime("%Y-%m-%d")
        by_day.setdefault(day, []).append(s)

    # songs fell off the API's list between runs: the oldest song we got now is newer than the newest we had
    gap = None
    if last_seen and fresh[0]["t"] > last_seen:
        gap = {"from": last_seen, "to": fresh[0]["t"]}

    added = 0
    for day, songs in by_day.items():
        path = days_dir / f"{day}.json"
        data = load(path, {"date": day, "tracks": [], "gaps": []})
        have = {key(s) for s in data["tracks"]}
        new = [s for s in songs if key(s) not in have]
        if not new:
            continue
        data["tracks"] = sorted(data["tracks"] + new, key=lambda s: s["t"])
        added += len(new)
        path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")

    if gap:
        # record the gap on the day it started (and the day it ended, if different)
        for t in {gap["from"], gap["to"]}:
            day = parse_time(t).astimezone(TZ).strftime("%Y-%m-%d")
            path = days_dir / f"{day}.json"
            data = load(path, {"date": day, "tracks": [], "gaps": []})
            if gap not in data["gaps"]:
                data["gaps"].append(gap)
                path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
        print(f"gap: songs between {gap['from']} and {gap['to']} weren't recorded")

    if not added and not gap:
        print("no new songs")
        return

    counts = {}
    for p in sorted(days_dir.glob("*.json")):
        counts[p.stem] = len(json.loads(p.read_text())["tracks"])
    newest = max([last_seen or ""] + [s["t"] for s in fresh])
    index = {"updated": iso(now), "first": min(counts), "last": newest, "days": counts}
    (root / "index.json").write_text(json.dumps(index, separators=(",", ":")) + "\n")
    print(f"added {added} songs; {sum(counts.values())} songs over {len(counts)} days")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: python3 prototypes/record_tracks.py <data folder>")
    main(sys.argv[1])
