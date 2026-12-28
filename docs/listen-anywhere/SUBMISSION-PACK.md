# Submission pack: directory listings for KSCU 103.3 FM

Everything station staff need to fix or claim KSCU's listings. Use the station's own account (gm@kscu.org) for every form, not a personal one, so the next GM can get in. Nothing here has been submitted yet.

Logos: every image is the regular KSCU logo or the favicon K, at the sizes these services ask for, in `static/station-kit/` (live at `https://kscu.org/station-kit/...` once merged). To rebuild them, run `python3 docs/listen-anywhere/make_media.py`.

## Copy-paste station details

| Field | Value |
|---|---|
| Station name | KSCU 103.3 FM |
| Call sign | KSCU |
| Frequency / band | 103.3 FM |
| Slogan | The Underground Sound |
| City of license | Santa Clara, CA |
| Address | 500 El Camino Real, Santa Clara, CA 95053, USA |
| Country / time zone | United States / Pacific (America/Los_Angeles) |
| Language | English |
| Station type | Terrestrial broadcast (FCC-licensed, non-commercial, college) |
| Owner | Santa Clara University |
| Genres | College Radio; also Alternative, Indie, Eclectic |
| Website | https://kscu.org/ |
| Listen page | https://kscu.org/listen/ |
| Contact email | gm@kscu.org |
| Stream URL (give this to directories) | https://kscu.streamguys1.com/live |
| Stream format / bitrate | AAC, 128 kbps (48 kHz stereo) |
| Stream URL without HTTPS (only if a form refuses https) | http://kscu.streamguys1.com/live |
| Playlist files | https://kscu.org/listen.m3u, https://kscu.org/listen.pls |
| Logo (vector) | https://kscu.org/kscu_logo.svg |
| Square icon for directories | https://kscu.org/station-kit/kscu-k-1200.png (K, 1200×1200 PNG) |
| Small square icon | https://kscu.org/station-kit/kscu-k-600.png (K, 600×600) |
| Podcast / large square art | https://kscu.org/station-kit/kscu-k-3000.jpg (K, 3000×3000 JPG, RGB) or kscu-logo-square-3000.jpg (full logo) |
| Cover / banner | https://kscu.org/station-kit/kscu-banner-1024x300.png (1024×300) |
| Link preview | https://kscu.org/station-kit/kscu-share-1200x630.png (1200×630) |
| Social headers | kscu-banner-1500x500.png (X), kscu-banner-2560x1440.png (YouTube), kscu-story-1080x1920.png (stories) |
| Transparent logo | https://kscu.org/station-kit/kscu-logo-2000-transparent.png |
| FCC public file | https://publicfiles.fcc.gov/fm-profile/KSCU |
| Instagram | https://www.instagram.com/kscuradio/ |

**Short description (under 150 characters):**

> Santa Clara University's student-run radio station. Non-commercial music, sports and talk, 24/7 from Santa Clara, California.

**Long description:**

> KSCU 103.3 FM is Santa Clara University's student-run radio station, carrying on a tradition of campus radio at Santa Clara that goes back to 1948. Over 100 DJs play non-commercial, independent and underground music, alongside Broncos sports and talk shows, live from the basement of Benson Center, 24 hours a day.

Use the direct stream URL (`https://kscu.streamguys1.com/live`) in directory forms, not `kscu.org/stream`. Some directories reject redirects or check that the URL is the audio itself. Don't use StreamGuys' `live.m3u`: it points at a broken address.

---

## 1. TuneIn: claim and update the existing listing (most important)

TuneIn also powers Alexa, Google, Sonos and many cars, so fix this one first.

- **Listing:** KSCU, station ID `s35259`, https://tunein.com/radio/KSCU-1033-s35259/
- **Problems now:** old logo; the contact is an old staff member's personal email; no now-playing; description reads "Streaming 24/7, 365 days a year!"
- **Cost:** free. Don't sign up for "TuneIn On Air" (paid). It's for US stations that aren't on TuneIn yet, and KSCU already is.

**Where it stands (2026-12-28):** the Web Director made a broadcaster account (sign-in is a one-time code by email, no password). The portal showed "No stations found", so we sent a portal access request for s35259 that also asks for AIR credentials. TuneIn's auto-reply says answers take up to 5 days. When they link the station, do step 3.

Steps:

1. Go to https://broadcasters.tunein.com/stations/edit and create a broadcaster account. Sign-in is a one-time code sent by email. You'll accept TuneIn's terms here. *(Done.)*
2. If KSCU isn't linked to the account, request access: https://broadcaster-help.tunein.com/en/support/tickets/new?ticket_form=broadcaster_portal_access *(Sent. The form has a reCAPTCHA, so a person has to submit it.)*
   - Station: KSCU 103.3 FM, ID s35259, URL above
   - Proof you run it: FCC call sign KSCU, city of license Santa Clara CA, 103.3 FM, FCC public file link, and that you're writing from the station's official email. Mention that the current contact is a former staff member's address.
3. Once in, update:
   - Logo → `kscu-k-1200.png` (1200×1200)
   - Cover photo → `kscu-banner-1024x300.png` (1024×300)
   - Slogan → The Underground Sound
   - Description → long description above
   - Website → https://kscu.org/
   - Email → gm@kscu.org
   - Check the stream is `https://kscu.streamguys1.com/live`, AAC, 128
   - Genre → College Radio
4. Now-playing on TuneIn comes from Spinitron's AIR push; see section 5.

Then test on devices: "Alexa, play KSCU on TuneIn", "Hey Google, play KSCU 103.3 on TuneIn", "Hey Siri, play KSCU on TuneIn".

## 2. iHeartRadio: correct the listing

- **Listing:** "103.3 KSCU", call letters KSCU-FM, iHeart ID `18343`, market San Jose CA. It was added by iHeart ("Scraped US"), not by us.
- **Wrong:** website is `https://www.kscu.com` (should be `https://kscu.org/`). Description "Santa Clara University Underground Sound" could be the short description above. Genre is "Alternative".
- **Right:** stream is `https://kscu.streamguys1.com/live`.

What we found on 2026-12-28:

- **Don't use the Streamers Portal** (streamers.iheart.com). It's for stations that aren't on iHeart yet. It needs an HLS (HE-AAC) stream and an Icecast AAC stream, both over HTTP and HTTPS, plus media liability insurance ($1M per claim, $2M total). KSCU is already listed, so none of that applies.
- **iHeart's web player pages return "403 This page is currently unavailable"** for every station we tried, including Z100, even in a normal Chrome. It's an iHeart-side block, not a KSCU problem. Test KSCU in the iHeart app instead.
- **iHeart has no email address for listing fixes.** Use the help form.

Steps:

1. Open https://help.iheart.com/hc/en-us/requests/new in a normal browser and pick **Contact Us**.
2. Under "Please choose your issue below", pick **Submitting to iHeart/Managing your content**.
3. Send it from gm@kscu.org with this message:

> Hello, I'm writing for KSCU 103.3 FM, Santa Clara University's student radio station (FCC call sign KSCU, licensed to Santa Clara, CA). Your app already lists us as "103.3 KSCU" (live station ID 18343), and the stream works. Please correct the listing:
>
> - Website: https://kscu.org/ (it now shows www.kscu.com, which isn't ours)
> - Description: Santa Clara University's student radio
> - Logo (1200×1200 PNG): https://kscu.org/station-kit/kscu-k-1200.png
> - Genre: College
> - Stream (unchanged): https://kscu.streamguys1.com/live
>
> We can confirm from this address, which is the station email on kscu.org and in our FCC public file. Thank you!

## 3. Radio Browser: switch to HTTPS and fix the logo (needs a GitLab account)

- **Listing:** https://www.radio-browser.info/history/395b4665-0898-49c5-9898-c6fbc75c5502
- **Wrong:** stream is `http://` instead of `https://`; homepage is `www.kscu.org`; the logo points at an old WordPress file that no longer loads; no map location.
- Radio Browser no longer takes edits on its site (checked 2026-12-28). Corrections go in as a merge request to its public data repo, which needs a free GitLab account.

Steps:

1. Sign in to GitLab (gitlab.com). If you don't have an account, make one with the station email.
2. On the station page, click **Change request** → **Open prefilled in GitLab**. If GitLab shows a 404, fork https://gitlab.com/radiobrowser/radio-database once and open the link again.
3. File name: `us/kscu_103_3_fm.json` (it goes in the `src` folder).
4. Replace the contents with this, then commit and open the merge request:

```json
[
  {
    "stationuuid": "395b4665-0898-49c5-9898-c6fbc75c5502",
    "name": "KSCU 103.3 FM",
    "url": "https://kscu.streamguys1.com/live",
    "homepage": "https://kscu.org/",
    "favicon": "https://kscu.org/station-kit/kscu-k-600.png",
    "tags": "alternative,college radio,eclectic,indie,santa clara,student radio",
    "countrycode": "US",
    "iso_3166_2": "US-CA",
    "languagecodes": "en",
    "geo_lat": 37.3496,
    "geo_long": -121.9390
  }
]
```

The favicon link is live (checked 2026-12-28).

**Where it stands (2026-12-28):** merge request opened: https://gitlab.com/radiobrowser/radio-database/-/merge_requests/795 (file `src/us/kscu_103_3_fm.json`, from a fork on the Web Director's GitLab account). It merges cleanly. Its CI didn't run because GitLab wants a separate identity check (phone or card) before new accounts can run pipelines. That's optional, since maintainers can run CI themselves. Once it's merged, check the station page for the `https://` stream and the K logo.

Radio Browser also lets stream owners set these values with HTTP headers on the stream (`icy-index-metadata: 1`, `icy-logo`, and others). That would need StreamGuys to change the server, and it would rename the listing to the stream's own name ("KSCU -- The Underground Sound"). The GitLab route is simpler.

## 4. Radio Garden: nothing needed now

- **Listing:** "KSCU Santa Clara 103.3 FM", https://radio.garden/listen/kscu-santa-clara-103-3-fm/rA9DaUAP, already on the secure StreamGuys stream.
- If anything is wrong, use their form and pick **Station update**: https://docs.google.com/forms/d/e/1FAIpQLSd5z1wp9WaUUVoCWpGQIssoCuvHrnfu-ndO1QZts1iR2eVksw/viewform
- Their rules, which kscu.org meets once /listen/ is live: stream online 24/7; stream reachable from the station's website (the /listen/ page shows it); schedule and contact info on the site (/schedule/, /about/); MP3, AAC, M3U or PLS; available worldwide.
- The form says never to send passwords through it.

## 5. Get song titles into the stream and onto TuneIn (Spinitron admin)

Right now the stream's built-in title is empty (`StreamTitle=''`), so VLC, Radio Garden, car dashboards and TuneIn show no song. Spinitron already knows each song and can push it out. Spinitron's guide: https://forum.spinitron.com/t/metadata-push-guide/144

- **Icecast channel (song titles inside the stream):** a push channel whose template is
  `http://USER:PASS@kscu.streamguys1.com:80/admin/metadata?mount=/live&mode=updinfo&song=%an%%20-%20%sn%`
  where USER and PASS are the StreamGuys Icecast **admin** login (from StreamGuys, not the encoder's source password). Leave the channel form's own username and password fields empty, as the guide says. Keep the slash in `mount=/live`.
- **TuneIn AIR channel (now-playing on TuneIn, Alexa, cars):** email broadcaster-support@tunein.com with station ID **s35259**, saying KSCU uses Spinitron, and ask for AIR API credentials. Then add a push channel with
  `http://air.radiotime.com/Playing.ashx?partnerId=PARTNERID&partnerKey=PARTNERKEY&id=s35259&title=%sn%&artist=%an%&album=%dn%`

## 6. Smart speakers and Siri: nothing to submit

Alexa and Google play radio through TuneIn and iHeart. Apple has no public form for radio stations. Once 1 and 2 are done, test the phrases on the /listen/ page. A custom Alexa skill isn't needed, as the Dec 20 plan says.

## 7. Spotify, Apple Podcasts, Amazon Music: later, only for a podcast

Spotify has no live radio. A KSCU podcast would carry **talk and sports shows only**. Spotify's podcast rules say podcasts "should not be used to distribute music tracks, DJ mixes, or similar musical content", "regardless of the licensing status". Before posting game audio, check with SCU Athletics who holds the broadcast rights.

When the show archive happens:

- **Spotify for Creators** (free hosting, publishes to Spotify): https://creators.spotify.com/
- **Apple Podcasts Connect**: needs an Apple Account and the RSS feed; cover art `kscu-k-3000.jpg` or `kscu-logo-square-3000.jpg` (3000×3000, RGB).
- **Amazon Music for Podcasters**: "Add or Claim Your Podcast"; put gm@kscu.org in the RSS feed first so they can verify.

Meanwhile, the KSCU Spotify profile (`open.spotify.com/user/kscu`) is the Spotify presence, and it's already linked in the site header and on /listen/.
