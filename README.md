# playlist-data

Every song played on KSCU, for kscu.org/playlists/. Written every 10 minutes by the "Record KSCU playlists"
GitHub Action (on `main`, script `prototypes/record_tracks.py`). The playlists page reads these files from
`https://raw.githubusercontent.com/GrantSwanson117/kscu-site/playlist-data/...`.

- `index.json`: which days exist and how many songs each has.
- `days/YYYY-MM-DD.json`: one Pacific-time day, oldest song first, plus any stretches that weren't recorded.

The branch is replaced by a single fresh commit on every run, so don't edit it by hand or base work on it.
