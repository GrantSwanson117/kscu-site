# Submission pack: directory listings for KSCU 103.3 FM

Everything station staff need to fix or claim KSCU's listings. Use the station's own account (gm@kscu.org) for every form, not a personal one, so the next GM can get in. Nothing here has been submitted yet.

Logo files are in `static/station-kit/`. Once this branch is merged they're also live at `https://kscu.org/station-kit/...`.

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
| Square logo | https://kscu.org/station-kit/kscu-logo-1200.png (1200×1200 PNG) |
| Large square logo | https://kscu.org/station-kit/kscu-logo-3000.png (3000×3000 PNG), or `.jpg` |
| Small logo / favicon | https://kscu.org/station-kit/kscu-logo-600.png |
| Banner / cover | https://kscu.org/station-kit/kscu-cover-1024x300.png (1024×300 PNG) |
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

Steps:

1. Go to https://broadcasters.tunein.com/stations/edit and create a broadcaster account with **gm@kscu.org**. You'll accept TuneIn's terms here.
2. If KSCU isn't linked to the account, request access: https://broadcaster-help.tunein.com/en/support/tickets/new?ticket_form=broadcaster_portal_access
   - Station: KSCU 103.3 FM, ID s35259, URL above
   - Proof you run it: FCC call sign KSCU, city of license Santa Clara CA, 103.3 FM, FCC public file link, and that you're writing from the station's official email. Mention that the current contact is a former staff member's address.
3. Once in, update:
   - Logo → `kscu-logo-1200.png`
   - Cover photo → `kscu-cover-1024x300.png`
   - Slogan → The Underground Sound
   - Description → long description above
   - Website → https://kscu.org/
   - Email → gm@kscu.org
   - Check the stream is `https://kscu.streamguys1.com/live`, AAC, 128
   - Genre → College Radio
4. Optional, later: ask TuneIn about their **AIR API** for now-playing, which lets our server send song titles. That would be a change to the KSCU API server, not this site.

Then test on devices: "Alexa, play KSCU on TuneIn", "Hey Google, play KSCU 103.3 on TuneIn", "Hey Siri, play KSCU on TuneIn".

## 2. iHeartRadio: correct the listing

- **Listing:** "103.3 KSCU", call letters KSCU-FM, iHeart ID `18343`, market San Jose CA. It was added by iHeart ("Scraped US"), not by us.
- **Wrong:** website is `https://www.kscu.com` (should be `https://kscu.org/`). Description "Santa Clara University Underground Sound" could be the short description above. Genre is "Alternative".
- **Right:** stream is `https://kscu.streamguys1.com/live`.

Steps:

1. Open iHeart's help article **"Adding your Stream to iHeart"** in a normal browser (it blocks automated reads): https://help.iheart.com/hc/en-us/articles/12234033084941-Adding-your-Stream-to-iHeart
2. Follow its contact route and ask for a correction to ID 18343: website → https://kscu.org/, description → short description, logo → `kscu-logo-1200.png`, genre → College.
3. If the article only covers paid distribution partners, use iHeart's general help contact form and give the same details.

## 3. Radio Browser: switch to HTTPS and add a logo (5 minutes, no account)

- **Listing:** https://www.radio-browser.info/history/395b4665-0898-49c5-9898-c6fbc75c5502
- **Wrong:** stream is `http://` instead of `https://`; no logo; 0 votes.

Steps: open the listing → **Change request** → set:

| Field | Value |
|---|---|
| Name | KSCU 103.3 FM |
| Stream URL | https://kscu.streamguys1.com/live |
| Homepage | https://kscu.org/ |
| Favicon / logo URL | https://kscu.org/station-kit/kscu-logo-600.png (live after this branch merges) |
| Country / state | United States / California |
| Language | english |
| Tags | college radio, alternative, indie, eclectic, santa clara |

Then press **Vote** once from a station computer. Apps use votes to rank results.

## 4. Radio Garden: nothing needed now

- **Listing:** "KSCU Santa Clara 103.3 FM", https://radio.garden/listen/kscu-santa-clara-103-3-fm/rA9DaUAP, already on the secure StreamGuys stream.
- If anything is wrong, use their form and pick **Station update**: https://docs.google.com/forms/d/e/1FAIpQLSd5z1wp9WaUUVoCWpGQIssoCuvHrnfu-ndO1QZts1iR2eVksw/viewform
- Their rules, which kscu.org meets once /listen/ is live: stream online 24/7; stream reachable from the station's website (the /listen/ page shows it); schedule and contact info on the site (/schedule/, /about/); MP3, AAC, M3U or PLS; available worldwide.
- The form says never to send passwords through it.

## 5. Get song titles into the stream (station engineer / Spinitron admin)

Right now the stream's built-in title is empty (`StreamTitle=''`), so VLC, Radio Garden, car dashboards and TuneIn show no song. Spinitron already knows each song. In Spinitron's admin, look for metadata push to a streaming server and point it at the StreamGuys Icecast mount `/live`, or ask StreamGuys support how they take title updates. Unverified: confirm in Spinitron before promising it.

## 6. Smart speakers and Siri: nothing to submit

Alexa and Google play radio through TuneIn and iHeart. Apple has no public form for radio stations. Once 1 and 2 are done, test the phrases on the /listen/ page. A custom Alexa skill isn't needed, as the Dec 20 plan says.

## 7. Spotify, Apple Podcasts, Amazon Music: later, only for a podcast

Spotify has no live radio. A KSCU podcast would carry **talk and sports shows only**. Spotify's podcast rules say podcasts "should not be used to distribute music tracks, DJ mixes, or similar musical content", "regardless of the licensing status". Before posting game audio, check with SCU Athletics who holds the broadcast rights.

When the show archive happens:

- **Spotify for Creators** (free hosting, publishes to Spotify): https://creators.spotify.com/
- **Apple Podcasts Connect**: needs an Apple Account and the RSS feed; cover art `kscu-logo-3000.jpg` (3000×3000, RGB).
- **Amazon Music for Podcasters**: "Add or Claim Your Podcast"; put gm@kscu.org in the RSS feed first so they can verify.

Meanwhile, the KSCU Spotify profile (`open.spotify.com/user/kscu`) is the Spotify presence, and it's already linked in the site header and on /listen/.
