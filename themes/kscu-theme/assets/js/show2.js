function underlineLinksInParagraph(htmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, "text/html");
    const links = doc.getElementsByTagName("a");
    for (let j = 0; j < links.length; j++) {
        // Add class "link-style"
        links[j].classList.add("link-style");
    }
    return doc.documentElement.innerHTML;
}

function replaceBreaksAndParagraphsWithSpaces(text) {
    console.log(text);

    // let toReturn = text.replace(/<br\s*\/?>|<br\s*>\s*<\/br\s*>/gi, ' ').trim();
    // toReturn = toReturn.replace(/<p>|<\/p>/gi, ' ').trim();
    let toReturn = text.replace(/<br\s*\/?>|<br\s*>\s*<\/br\s*>|<p[^>]*>|<\/p>/gi, ' ').trim();
    return toReturn;
}

async function updateShowData() {
    try {
        const [currentRes, nextRes] = await Promise.all([
            fetch(`https://kscuapi.org/shows/current`),
            fetch(`https://kscuapi.org/shows/next`)
        ]);

        if (!currentRes.ok || !nextRes.ok) throw new Error("Error fetching data from the KSCU API");

        const currentData = await currentRes.json();
        const nextData = await nextRes.json();

        store('show_data', currentData);
        store('next_show_data', nextData);
        
        return { currentData, nextData };
    } catch (error) {
        console.error("Fetch failed, retrying...", error);
        setTimeout(updateShowData, 2000); 
    }
}

async function placeShow() {
    let data;
    let nextData;
    try {
        data = store.get("show_data");
    }
    catch (error) {
        console.log("Could not get show data from store")
        await fetchCurrentShow()
        data = store.get("show_data");
    }
    try{
        nextData = store.get("next_show_data")
    }
    catch(error) {
        await fetchNextShow()
        nextData = store.get("next_show_data")
    }
}

function placeDesc(parentElement, descriptionElement, descriptionText) {
    if (!descriptionText || descriptionText.trim() === "") {
        return;
    }

    descriptionText = replaceBreaksAndParagraphsWithSpaces(descriptionText);

    // Add quotes around the description if they don't already exist
    if (!/^".+"$/.test(descriptionText) && !/^“.+”$/.test(descriptionText)) {
        descriptionText = `“${descriptionText}”`;
    }

    // DOMPurify configuration object
    var config = {
        ALLOWED_TAGS: ['strong', 'em', 'ol', 'ul', 'li', 'br', 'a', 'p'],
        ALLOWED_ATTR: ['href', 'target'], // You can add more allowed attributes if needed
        ALLOW_STYLES: [],
        FORBID_ATTR: ['style']
    };

    // Sanitize the description
    descriptionText = DOMPurify.sanitize(descriptionText, config);

    descriptionText = underlineLinksInParagraph(descriptionText);

    descriptionElement.innerHTML = descriptionText;
    parentElement.style.display = "block";
}

// Cover drawings: each card has its own. Live now is the microphone, on air; Next up is an alarm clock, ticking
// and ringing now and then. KSCU Autoplay (no DJ in the studio) gets the pup asleep on the decks instead.
const LIVE_COVER = { src: "/genres/ink-mic.svg?v=2", alt: "A microphone on air" };
const NEXT_COVER = { src: "/genres/ink-clock.svg?v=2", alt: "An alarm clock ticking" };
const NAP = { src: "/genres/autoplay-nap.svg?v=2", alt: "A puppy asleep on a spinning record" };
const isAutoplay = title => /autoplay/i.test(title || "");
const coverFor = (title, card) => isAutoplay(title) ? NAP : card;

// Show times, in the listener's own time zone: a little "today" / "tomorrow" sticker, then "9am → 1pm".
// The API's timeslot text varies ("9:00AM-1:00PM(cohost)", "1:00-4:00PM"), so this works from start_time/end_time:
// minutes after midnight, Pacific. The sticker goes by the listener's calendar: a show starting after their midnight
// is "tomorrow". Live now always says "today": it's on right now.
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function pacificNow() {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hourCycle: "h23",
        year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", weekday: "long" })
        .formatToParts(new Date()).map(p => [p.type, p.value]));
    const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return { day: DAYS.indexOf(parts.weekday.toLowerCase()), mins: +parts.hour * 60 + +parts.minute,
             // whole quarter hours: the wall clock above drops the seconds, which would otherwise nudge times a minute off
             offset: Math.round((asUTC - Date.now()) / 900000) * 15, y: +parts.year, m: +parts.month - 1, d: +parts.day };
}
function fmtClock(date) {
    const h = date.getHours(), m = date.getMinutes();
    return `${h % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`;
}
function showWhen(show, onAir) {
    const start = show && show.start_time, end = show && show.end_time;
    if (typeof start !== "number" || typeof end !== "number") return null;
    const now = pacificNow();
    let ahead = 0;
    if (onAir) {
        if (start > now.mins) ahead = -1;            // on air past Pacific midnight: it started yesterday
    } else {
        const day = DAYS.indexOf(String(show.day || "").toLowerCase());
        ahead = day < 0 ? 0 : (day - now.day + 7) % 7;
        if (ahead === 0 && start < now.mins) ahead = 7;
    }
    // the Pacific wall-clock time, shifted into the listener's zone
    const at = mins => new Date(Date.UTC(now.y, now.m, now.d + ahead, 0, mins) - now.offset * 60000);
    const from = at(start), to = at(end <= start ? end + 1440 : end);
    const t = new Date();
    const dayDiff = Math.round((new Date(from.getFullYear(), from.getMonth(), from.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    const label = onAir || dayDiff <= 0 ? "today" : dayDiff === 1 ? "tomorrow" : from.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
    return { label, from: fmtClock(from), to: fmtClock(to) };
}
function placeTime(elem, show, onAir) {
    const when = showWhen(show, onAir);
    elem.replaceChildren();
    if (!when) { elem.textContent = (show && typeof show.start_time === "string") ? show.start_time : ""; return; }   // e.g. Autoplay's "At This Hour!?"
    const row = document.createElement("span"), pill = document.createElement("span"), time = document.createElement("span");
    row.className = "when"; pill.className = "when-day"; time.className = "when-time";
    pill.textContent = when.label;
    time.textContent = `${when.from} → ${when.to}`;
    row.append(pill, time);
    elem.append(row);
}

// The drawings wobble with SVG filters. Safari draws those filters at low resolution when the
// SVG sits in an <img>, so the drawing goes in an <object>, which Safari draws sharp. The <img>
// moves inside the <object> and only shows if the drawing can't load.
function placeImage(elem, cover) {
    const autoplay = cover === NAP;
    let frame = elem.parentElement;
    if (frame.tagName !== "OBJECT") {
        const obj = document.createElement("object");
        obj.type = "image/svg+xml";
        obj.setAttribute("role", "img");
        obj.style.display = "block";
        obj.style.pointerEvents = "none";
        elem.replaceWith(obj);
        obj.append(elem);
        frame = obj;
    }
    frame.setAttribute("aria-label", cover.alt);
    frame.style.padding = autoplay ? "6%" : "10%";
    frame.style.width = frame.style.height = "100%";   // fill the square
    if (frame.getAttribute("data") !== cover.src) frame.data = cover.src;   // same drawing: leave it running

    elem.src = cover.src;
    elem.alt = cover.alt;
    elem.style.objectFit = "contain";
    elem.style.width = elem.style.height = "100%";
    elem.onerror = function() {
        console.error("Could not load the cover drawing", cover.src);
        elem.style.backgroundColor = "#222";
        elem.onerror = null;
    };
}

function fadeIn(element) {
    var opacity = 0;
    var timer = setInterval(function () {
        if (opacity >= 1) {
            clearInterval(timer);
        }
        element.style.opacity = opacity;
        element.style.filter = "alpha(opacity=" + opacity * 100 + ")";
        opacity += 0.1;
    }, 8);
}

function fadeOut(element) {
    var opacity = 1;
    var timer = setInterval(function () {
        if(opacity <= 0) {
            clearInterval(timer);
        }
        element.style.opacity = opacity;
        element.style.filter = "alpha(opacity=" + opacity * 100 + ")";
        opacity -= 0.1;
    }, 8);
}

async function placeShowDetails(overrideCurrent, overrideNext) {
    let data = overrideCurrent;
    let nextData = overrideNext;
if (!data) {
        try {
            data = store.get("show_data");
            if (!data) throw new Error("No data in store");
        } catch (error) {
            console.log("Fetching show data...");
            await fetchCurrentShow();
            data = store.get("show_data");
        }
    }
    if (!nextData) {
        try {
            nextData = store.get("next_show_data");
            if (!nextData) throw new Error("No data in store");
        } catch (error) {
            console.log("Fetching next show data...");
            await fetchNextShow();
            nextData = store.get("next_show_data");
        }
    }

    const redDot = document.getElementById("live-now-circle");
    const playHeader = document.getElementById("live-play");
    const leftHeader = document.getElementById("left-header-box");
    const rightHeader = document.getElementById("right-header-box");

    redDot.style.display = "block";
    playHeader.innerHTML = "LIVE";
    leftHeader.innerHTML = "LIVE NOW";
    rightHeader.innerHTML = "NEXT UP ON KSCU";
    
    const current = data; 
    const next = nextData
    const currentTitle = current.title || current.show_title;

    //Current show
    document.getElementById("left-show").textContent = current.title || current.show_title || "Unknown Show";
    document.getElementById("left-dj").innerHTML = DOMPurify.sanitize(`with ${current['dj_name']}`, { ALLOWED_TAGS: ['i'] });
    placeTime(document.getElementById("left-time"), current, true);
    document.getElementById("left-genre").textContent = current.category;
    
    placeDesc(document.getElementById("left-description-div"), document.getElementById("left-description"), current.description);
    placeImage(document.getElementById("left-image"), coverFor(currentTitle, LIVE_COVER));

    //Next show
    document.getElementById("right-show").textContent = next["show_title"];
    document.getElementById("right-dj").innerHTML = DOMPurify.sanitize(`with ${next['dj_name']}`, { ALLOWED_TAGS: ['i'] });
    placeTime(document.getElementById("right-time"), next, false);
    //document.getElementById("right-time").innerHTML = 'STUDENT SHOWS RETURN <br>MARCH 30TH!';
    document.getElementById("right-genre").textContent = next.category;
    
    placeDesc(document.getElementById("right-description-div"), document.getElementById("right-description"), next.description);
    placeImage(document.getElementById("right-image"), coverFor(next.show_title, NEXT_COVER));

    const target = document.getElementById("show_title");
    if (target) {
        target.innerHTML = `<b style="margin-right: 0.25rem; white-space: nowrap;">${current.show_title}</b> with ${current.dj_name}`;
    }
}

// "KSCU Sports is live now on Mixlr!" banner.
// The KSCU API's sportsLiveUpdate flag can stay "true" after a broadcast ends, which left the banner up
// when KSCU Sports was off the air. So we ask Mixlr itself (the same public check the Sports page uses)
// and keep re-checking every minute while either source says live, so the banner goes away when they sign off.
const sportsBanner = { apiSaysLive: false, timer: null };
async function updateSportsBanner() {
    const banner = document.getElementById("sports-row-div");
    if (!banner) return;
    let live = sportsBanner.apiSaysLive;
    try {
        const res = await fetch("https://api.mixlr.com/users/kscusports");
        if (res.ok) live = !!(await res.json()).is_live;
    } catch (error) {
        // Mixlr unreachable: fall back to what the KSCU API said
    }
    banner.style.display = live ? "block" : "none";
    clearTimeout(sportsBanner.timer);
    if (live || sportsBanner.apiSaysLive) {
        sportsBanner.timer = setTimeout(updateSportsBanner, 60000);
    }
}

async function openSSE() {
    let eventSource = new EventSource(`https://kscuapi.org/stream`);

    eventSource.addEventListener("showUpdate", async (event) => {
        console.log("Show Update Event Detected!");
        const freshData = await updateShowData(); 
        await placeShowDetails(freshData.currentData, freshData.nextData); 
    });

    eventSource.addEventListener("sportsLiveUpdate", (e) => {
        sportsBanner.apiSaysLive = e.data === "true";
        updateSportsBanner();
    });

    eventSource.addEventListener("viewsUpdate", (event) => {
        console.log("Views Event Detected!", event.data);
        const viewElem = document.querySelector("#view-count");
        if (viewElem) {
            viewElem.innerHTML = "";
            const img = document.createElement("img");
            img.src = "/eye_icon.png";
            img.alt = "Viewers";
            img.style.width = "16px";
            img.style.height = "16px";
            img.style.transform = "scale(2.5)"; 
            img.style.verticalAlign = "middle";
            img.style.marginRight = "5px";
            viewElem.appendChild(img);
            viewElem.appendChild(document.createTextNode(event.data));
        }
    });

    eventSource.onmessage = function(event) {
        console.log("Generic message:", event.data);
    };

    eventSource.onerror = function(err) {
        console.error("SSE Connection Error:", err);
    };
}
(async () => {
    const newShowData = await updateShowData();

    if (newShowData) {
        await placeShowDetails(
            newShowData.currentData,
            newShowData.nextData
        );
    }

    openSSE();
})();