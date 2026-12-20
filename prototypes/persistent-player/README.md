# Keep playing between pages (prototype)

`kscu-nav.js` keeps the live stream going while a listener moves around kscu.org, and puts the song, show and
album art on the phone's lock screen / notification controls.

## How it works
- Only while the stream is playing or loading. Otherwise links do ordinary page loads, so nobody who isn't
  listening is affected.
- A click on a kscu.org link fetches that page and swaps in its `<main id="main-content">`. The header (with the
  player) never reloads. Title, address bar, Back/Forward, scroll position and keyboard focus all follow.
- The new page's scripts run again, each in its own block, so a page visited twice doesn't hit
  "already declared" errors. Listeners and timers a page adds are removed when it's swapped out.
- Links are fetched on hover, so the swap is usually instant.
- Anything unexpected (fetch fails, a page without `#main-content`) falls back to a normal page load.
- Lock screen: title = song, artist = artist, album = show and DJ, artwork = album art (KSCU logo if none).
  It updates when the header's "now playing" changes. Play/pause on the lock screen press the site's own button.
  Skip and seek are switched off (it's live radio).

## To turn it on (not done; theme change)
1. Copy `kscu-nav.js` to `themes/kscu-theme/assets/js/`.
2. In `layouts/partials/header/basic.html`, load it **first**, above the other scripts:
   ```
   {{ $jsNav := resources.Get "js/kscu-nav.js" | resources.Minify | resources.Fingerprint "sha512" }}
   <script src="{{ $jsNav.RelPermalink }}" integrity="{{ $jsNav.Data.Integrity }}"></script>
   ```
3. In `assets/js/stream.js`, line 43, fix `data[""]["song"]` (it throws on every play, so the old lock-screen
   code and the "open links in a new tab" workaround below it never run). Suggested:
   `document.title = data["name"] + ' - ' + data["artists"]`.
4. Optional: in `show2.js`, refill the home page's Live Now / Up Next boxes after a swap:
   `addEventListener("kscu:page", () => placeShowDetails());`

## Known limits
- A page script that keeps top-level `const`s for inline `onclick="..."` attributes would need a small change.
- Listeners a page adds later from inside an async callback can't be told apart from the header's; pages can pass
  `{ signal: kscuNav.signal }` to be sure.
- Search engines and links shared from the address bar are unaffected: every URL is still a real page.

## Tested (local copy of kscu.org pages, stream muted)
Home → Schedule → Sports → Back → Home → Schedule, and Shows → episode → Playlists → Sports → Back:
the same audio kept playing throughout, no console errors, each page's scripts rebuilt it, and Back restored
the scroll position. Not tested: a real phone lock screen, Safari, the deployed site.
