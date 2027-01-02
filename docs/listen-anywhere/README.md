# Listen Anywhere: smart speakers, apps and directories

Where KSCU 103.3 FM can be heard outside kscu.org: what each service needs, what's already done, and what station staff still have to do. Checked on 2026-12-28.

To fill in the forms, see [SUBMISSION-PACK.md](SUBMISSION-PACK.md).

## The short version

KSCU is **already listed** on TuneIn, iHeartRadio, Radio Garden and Radio Browser, and every listing points at the right stream. Alexa and Google speakers play radio through TuneIn and iHeart, so they don't need a custom skill or action. The work left is cleanup: claim the TuneIn listing and give it the current logo and contact, correct iHeart's website address, switch Radio Browser to HTTPS, and get song titles into the stream.

## Our stream

| | |
|---|---|
| URL | `https://kscu.streamguys1.com/live` (HTTP also works) |
| Server | Icecast 2.4 at StreamGuys |
| Format | AAC-LC, 48 kHz stereo, 128 kbps (`audio/aac`) |
| HTTPS | Yes |
| CORS | `Access-Control-Allow-Origin: *` |
| Song titles in stream (ICY metadata) | **No.** The stream sends `StreamTitle=''`, so apps show no now-playing. |
| Stable address on our site | `https://kscu.org/stream` (redirect), `https://kscu.org/listen.m3u`, `https://kscu.org/listen.pls` |

AAC at 128 kbps over HTTPS fits what Radio Garden says it accepts ("MP3, AAC, M3U or PLS") and is what TuneIn and iHeart already play. Two problems found:

1. **No song titles in the stream.** The KSCU API knows the current song (it reads what the studio's Spotify account is playing; it doesn't use Spinitron), but nothing pushes it into the Icecast stream or to TuneIn. Spinitron, where DJs log their playlists, can push songs out on its own. Its [metadata push guide](https://forum.spinitron.com/t/metadata-push-guide/144) covers both: an Icecast push channel (needs the StreamGuys Icecast admin login) and a TuneIn AIR channel (needs an AIR partner ID and key, which TuneIn gives out at broadcaster-support@tunein.com). No code change is needed.
2. **StreamGuys' own playlist file is broken.** `https://kscu.streamguys1.com/live.m3u` points to `https://kscu.streamguys1.com:80/live` (HTTPS on port 80), which won't play. Don't give that file to directories. Use our `kscu.org/listen.m3u` instead.

## Service by service

| Service | How it works | Status now | Built here | Staff still need to |
|---|---|---|---|---|
| **TuneIn** | Directory that also powers Alexa, Google, Sonos, cars and smart TVs. US stations already on TuneIn manage their listing through the free broadcaster portal. "TuneIn On Air" is a paid program for new US stations, and KSCU doesn't need it. | Listed as **KSCU, s35259** ([page](https://tunein.com/radio/KSCU-1033-s35259/)), 6.3K favorites. Plays the right HTTPS AAC stream. Old logo, an old staff email as contact, no now-playing. | Listing link on /listen/ | **In progress:** broadcaster account made, and on 2026-12-28 we asked TuneIn to link s35259 and send AIR credentials (replies take up to 5 days). Then update logo, cover, description and contact. See the pack. |
| **Amazon Alexa** | Plays radio through TuneIn (built in) and iHeartRadio. No custom skill needed. | Should work now through TuneIn. **Not tested on a real Echo.** | Voice phrases on /listen/ | Test "Alexa, play KSCU 103.3" on an Echo, then "Alexa, play KSCU on TuneIn". If it fails, report it through the TuneIn portal. |
| **Google Home / Assistant** | Google's help page: "Play [radio station] on [radio service]". Providers are TuneIn and iHeartRadio. Nothing to submit to Google. | Should work through TuneIn. **Not tested.** | Voice phrases on /listen/; schema.org `RadioStation` + `BroadcastService` markup on the homepage and /listen/ | Test "Hey Google, play KSCU 103.3" on a speaker. Optional: claim KSCU's Google Business Profile so Google shows the right website and logo. |
| **Siri / Apple Music / HomePod** | Apple has no public form for radio stations. Apple Music's "Local Broadcasters" come from partners, and Apple doesn't document how. With the TuneIn app installed, "play X on TuneIn" goes through TuneIn. | Unknown in Apple Music. TuneIn route should work. **Not tested.** | Siri phrase on /listen/ | Test "Hey Siri, play KSCU on TuneIn". Nothing to submit. |
| **iHeartRadio** | Directory and app; Alexa and Google can also use it. | Listed as **"103.3 KSCU", id 18343**. Plays the right HTTPS stream. Marked as scraped (not managed by us). **Website is wrong: `www.kscu.com`** (should be `kscu.org`). | Mentioned on /listen/ (no direct link: iHeart's web player returns 403 for every station, Z100 included) | Ask iHeart through its help form ("Submitting to iHeart/Managing your content") to fix the website, description and logo. The message is in the pack. Don't use the Streamers Portal; it's for new stations and needs HLS and insurance. |
| **Radio Garden** | Hand-picked directory on a globe. Free form, reviewed by editors. They need the stream reachable from the station's website, plus a schedule and contact info on the site. | Listed as **"KSCU Santa Clara 103.3 FM"** ([page](https://radio.garden/listen/kscu-santa-clara-103-3-fm/rA9DaUAP)), on the secure StreamGuys stream. | /listen/ now shows the stream address on kscu.org, which is the ownership check they use | Nothing required. Use the form's "Station update" only if something looks wrong. |
| **Radio Browser** | Open, community-edited directory used by many free radio apps (and their smart speaker and car integrations). Corrections go in as a GitLab merge request (free account) or as HTTP headers on the stream. | Listed as **"KSCU 103.3 FM"** ([page](https://www.radio-browser.info/history/395b4665-0898-49c5-9898-c6fbc75c5502)), but on the **`http://`** URL, with homepage `www.kscu.org`, a dead logo link (old WordPress file) and no map location. | Nothing | Open the GitLab merge request with the corrected entry in the pack. **In progress:** [merge request !795](https://gitlab.com/radiobrowser/radio-database/-/merge_requests/795) is open and waiting on Radio Browser's maintainers. |
| **Spotify** | No live radio. Its podcast rules forbid using podcasts for "music tracks, DJ mixes, or similar musical content", "regardless of the licensing status". | KSCU has a Spotify profile (`open.spotify.com/user/kscu`) with playlists, already linked in the site header. | /listen/ explains this and links the profile and the Playlists page | Later: a podcast of **talk and sports shows only**, through Spotify for Creators (free). Check broadcast rights for game audio with SCU Athletics before publishing any play-by-play. |
| **Apple Podcasts / Amazon Music** | RSS podcast directories. Apple needs an Apple Account and square art 1400 to 3000 px, JPG or PNG, RGB. | No KSCU station podcast. (Some DJs run their own, like the Power Pop Show on iHeart.) | Nothing | Only if KSCU starts a show podcast (later, per the Dec 20 list). |
| **Other apps** (Sonos, myTuner, Streema, OnlineRadioBox, car head units) | Most use TuneIn's or Radio Browser's data, or their own scrapes. Sonos uses TuneIn. | Not checked one by one. | m3u/pls files and `kscu.org/stream` for any player that takes a URL | Fix TuneIn and Radio Browser first. Most of these follow. |

## What changed in the site (this branch)

- **`/listen/` page** (`content/listen/index.md`): voice commands for Alexa, Google, Siri and Sonos; app links; the stream address and playlist files; a Spotify explainer; logo links and station details for press. Linked from the footer on every page.
- **`kscu.org/stream`**: a 302 redirect to the live stream (in `netlify.toml`). One address for us to hand out; if the stream host changes, we change one line.
- **`kscu.org/listen.m3u` and `kscu.org/listen.pls`**: playlist files for VLC, Music, Winamp, receivers. The .pls also lists the `http://` stream for players without HTTPS.
- **schema.org markup** (`themes/kscu-theme/layouts/partials/radio-station-schema.html`, data in `data/station.yaml`): `RadioStation` and `BroadcastService` (call sign, 103.3 MHz FM, Santa Clara, Santa Clara University, logo, directory listings in `sameAs`). On the homepage and /listen/. The homepage's `WebSite` markup now names the station as publisher instead of an empty person.
- **Media kit** (`static/station-kit/`): the regular KSCU logo and the favicon K, with nothing added, at the sizes directories and social sites ask for: K squares (600, 1200, 1400, 3000), logo squares (1200, 3000), a transparent 2000 px logo, a 1024×300 cover, a 1200×630 link preview (now the site's default `og:image`), 1500×500, 1920×1080 and 2560×1440 banners, and a 1080×1920 story. Rebuild with `python3 docs/listen-anywhere/make_media.py`.

## Research notes

What was checked, and where. Claims marked "unverified" were not confirmed against the service's own docs or a real device.

- **TuneIn:** [tunein.com/broadcasters](https://tunein.com/broadcasters/) ("For stations located in the United States, TuneIn On Air lets you apply to be on TuneIn for one, low yearly price"); the broadcaster help articles on [adding](https://broadcaster-help.tunein.com/en/support/solutions/articles/151000172168-how-do-i-add-my-station-to-tunein-), [rejections](https://broadcaster-help.tunein.com/en/support/solutions/articles/151000172217-why-is-my-station-submission-being-rejected-) (most US terrestrial stations are already listed; logos 1200×1200 and covers 1024×300, PNG or JPG) and [updating a station](https://broadcaster-help.tunein.com/en/support/solutions/articles/151000172231-how-do-i-update-my-station-). TuneIn's streaming spec page wasn't reached. The KSCU record comes from TuneIn's public OPML API (`Describe.ashx?id=s35259`, `Tune.ashx?id=s35259`). That record has `is_available: false`, which isn't documented; the web page still shows a working player. Test on a device.
- **Alexa:** Amazon's help page returned 503. "TuneIn is Alexa's built-in radio provider" comes from iHeart's and third-party help pages, so it's unverified against Amazon.
- **Google:** [Google Nest help: listen to radio](https://support.google.com/googlenest/answer/7071793) and [Google Assistant: listen to radio](https://support.google.com/assistant/answer/7540307).
- **Apple:** [Apple support: radio in Music](https://support.apple.com/en-us/ht204944) doesn't say where stations come from. An [Apple developer forum thread](https://developer.apple.com/forums/thread/719557) asking how stations onboard to Siri has no answer.
- **iHeart:** the station record comes from iHeart's public API (`/api/v2/content/liveStations/18343`). The help article [Adding your Stream to iHeart](https://help.iheart.com/hc/en-us/articles/12234033084941-Adding-your-Stream-to-iHeart) (read in Chrome on 2026-12-28) covers only new stations through the Streamers Portal: HLS plus Icecast AAC over HTTP and HTTPS, FCC call letters, and E&O insurance ($1M per claim, $2M total). Name up to 30 characters, description up to 40, logo 1200×1200 PNG. Stations on iHeart "automatically" work on Alexa and Google Home. Fixes to an existing listing go through the [help form](https://help.iheart.com/hc/en-us/requests/new).
- **Radio Garden:** [station submission form](https://docs.google.com/forms/d/e/1FAIpQLSd5z1wp9WaUUVoCWpGQIssoCuvHrnfu-ndO1QZts1iR2eVksw/viewform) guidelines; KSCU's entry from Radio Garden's own search.
- **Radio Browser:** KSCU's entry from the public API (`/json/stations/search?name=KSCU`) and its station page.
- **Spotify:** [policy on submitting music via a podcast](https://support.spotify.com/us/creators/article/policy-on-submitting-music-via-spotify-for-creators/), [getting your show on Spotify](https://support.spotify.com/us/creators/article/getting-your-show-on-spotify/). No Spotify page offers broadcasters a way to add a live stream.
- **Apple Podcasts art:** [Apple show cover spec](https://podcasters.apple.com/support/5514-show-cover-template).
- **Stream facts:** read directly from `kscu.streamguys1.com` (response headers, `status-json.xsl`, ADTS header, ICY metadata).
