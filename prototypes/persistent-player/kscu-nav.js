/*
  PROTOTYPE: keep KSCU playing while you move around the site.

  While the live stream is playing (or loading), clicks on links to other kscu.org pages don't reload the page.
  This script fetches the next page, swaps in its <main id="main-content">, updates the title and address bar,
  and runs that page's own scripts. The header, with the player in it, never reloads, so the audio never stops.
  When nothing is playing, links behave normally (full page loads), so a bug here can't break browsing for anyone
  who isn't listening.

  It also keeps the phone's lock screen / notification controls in step with the song and show on air.

  Wiring (see README.md): load this once, at the top of the theme's header partial, before any page content,
  so it can tell which listeners and timers belong to the page (and must go when the page goes).
*/
(() => {
  if (window.kscuNav) return;
  const MAIN = "main-content";
  const SKIP = /\.(pdf|png|jpe?g|gif|svg|webp|mp3|m4a|wav|zip|ics|xml|json|txt)$/i;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // ---------------------------------------------------------------- is the radio on?
  const player = () => (typeof sound !== "undefined" ? sound : null);          // the Howl from stream.js
  const listening = () => { const s = player(); return !!s && (s.playing() || s.state() === "loading"); };

  // ---------------------------------------------------------------- page clean-up
  // Page scripts add window/document listeners and timers. When their page is swapped out, those must go too,
  // or they keep running against elements that no longer exist. Anything added by a script that sits inside
  // <main> belongs to the page; the header's own scripts (player, now playing) are left alone.
  // (Listeners a page adds later from inside an async callback can't be told apart; pages can pass
  // { signal: kscuNav.signal } to be sure.)
  let page = new AbortController(), timers = new Set();
  const addListener = EventTarget.prototype.addEventListener, setIv = window.setInterval, clearIv = window.clearInterval;
  const fromPage = () => { const cs = document.currentScript; return !!(cs && cs.closest && cs.closest("#" + MAIN)); };
  for (const target of [window, document]) {
    target.addEventListener = function (type, fn, opts) {
      if (fromPage() && !(opts && opts.signal)) opts = Object.assign(typeof opts === "object" ? opts : { capture: !!opts }, { signal: page.signal });
      return addListener.call(this, type, fn, opts);
    };
  }
  window.setInterval = function () { const id = setIv.apply(window, arguments); if (fromPage()) timers.add(id); return id; };
  window.clearInterval = id => { timers.delete(id); clearIv(id); };
  function endPage() { page.abort(); page = new AbortController(); timers.forEach(clearIv); timers.clear(); }

  // ---------------------------------------------------------------- fetching pages
  const cache = new Map();                      // url -> Promise<Document>, from hovering a link before clicking it
  function fetchPage(url) {
    if (!cache.has(url)) {
      cache.set(url, fetch(url, { credentials: "same-origin" }).then(r => {
        if (!r.ok || !/text\/html/.test(r.headers.get("content-type") || "")) throw new Error(r.status);
        return r.text();
      }).then(t => new DOMParser().parseFromString(t, "text/html")));
      setTimeout(() => cache.delete(url), 30000);
    }
    return cache.get(url);
  }

  // ---------------------------------------------------------------- swapping
  let busy = 0, shown = location.pathname + location.search;
  async function go(url, { push = true, scroll = null } = {}) {
    const ticket = ++busy;
    document.documentElement.classList.add("kscu-loading");
    if (push) history.replaceState(Object.assign({}, history.state, { kscu: 1, kscuY: scrollY }), "");
    endPage();                                           // right away, so the old page's own hashchange/popstate handlers don't fire
    let doc;
    try { doc = await fetchPage(url); } catch (e) { location.assign(url); return; }     // anything odd: a normal page load
    if (ticket !== busy) return;                                                          // a newer click won
    const next = doc.getElementById(MAIN), here = document.getElementById(MAIN);
    if (!next || !here) { location.assign(url); return; }

    if (push) history.pushState({ kscu: 1 }, "", url);
    shown = location.pathname + location.search;
    document.title = doc.title;
    window.pageTitle = doc.title;                       // stream.js puts this back on pause (while playing, the tab shows the song)
    for (const sel of ['meta[name="description"]', 'link[rel="canonical"]']) {
      const a = document.head.querySelector(sel), b = doc.head.querySelector(sel);
      if (a && b) a.replaceWith(b.cloneNode(true));
    }
    syncShell(doc);
    here.className = next.className;
    here.replaceChildren(...[...next.childNodes].map(n => document.importNode(n, true)));
    await runScripts(here);

    // where to look: back/forward returns to where you were, a #link goes to its target, otherwise the top
    const hash = new URL(url, location.href).hash, target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (scroll != null) restore(scroll, ticket);
    else if (target) target.scrollIntoView({ block: "start", behavior: "instant" });
    else scrollTo({ top: 0, behavior: "instant" });
    here.setAttribute("tabindex", "-1");
    here.focus({ preventScroll: true });                                                 // screen readers start at the new page
    document.documentElement.classList.remove("kscu-loading");
    if (typeof placeTracks === "function") placeTracks();                                // the home page's recently played list
    dispatchEvent(new CustomEvent("kscu:page", { detail: { url } }));                    // for show2.js etc. to refill their boxes
    announce(doc.title);
  }

  // Everything outside <main> that differs between pages: the announcement banner (not on Sports), the page-width
  // style, the site footer (Sports has its own), and anything the old page added to <body>. Pieces with an id match
  // by id, so the player header (#nav, #show-details-body, ...) and its live state stay put; the rest match by their
  // text. Missing pieces are added next to their neighbours in the incoming page, extra ones are removed.
  function syncShell(doc) {
    const main = document.getElementById(MAIN);
    const key = el => el.id ? `#${el.id}` : `${el.tagName}|${el.className}|${el.textContent.replace(/\s+/g, " ").trim().slice(0, 400)}`;
    const fixed = el => /^(SCRIPT|LINK|NOSCRIPT|CANVAS)$/.test(el.tagName) || el.classList.contains("kscu-sr");
    const mine = [...document.body.children].filter(el => !fixed(el) && !el.contains(main));
    const theirs = [...doc.body.children].filter(el => !fixed(el) && el.id !== MAIN && !el.querySelector(`#${MAIN}`));
    const want = new Set(theirs.map(key)), have = new Map(mine.map(el => [key(el), el]));
    for (const [k, el] of have) if (!want.has(k)) { el.remove(); have.delete(k); }
    theirs.forEach((el, i) => {
      if (have.has(key(el))) return;
      const copy = document.importNode(el, true);
      const after = theirs.slice(i + 1).map(n => have.get(key(n))).find(Boolean);
      if (after) after.before(copy);
      else if (theirs.slice(0, i).some(n => have.has(key(n))) || !main) document.body.append(copy);   // after the page, e.g. the footer
      else main.closest("body > *").before(copy);
      have.set(key(el), copy);
    });
  }

  // back/forward: the page may still be building (fetching its data), so keep trying until it's tall enough
  function restore(y, ticket, tries = 0) {
    scrollTo({ top: y, behavior: "instant" });
    if (Math.abs(scrollY - y) > 2 && tries < 40 && ticket === busy) setTimeout(() => restore(y, ticket, tries + 1), 50);
  }

  // scripts inserted with innerHTML don't run; recreate them in order. Inline ones run in their own block so a
  // page visited twice doesn't trip over its own `const`s.
  async function runScripts(root) {
    for (const old of [...root.querySelectorAll("script")]) {
      const s = document.createElement("script");
      for (const { name, value } of old.attributes) s.setAttribute(name, value);
      const same = old.src && new URL(old.src, location.href).origin === location.origin;
      if (same && s.type !== "module") {                // the site's own script files: run them in a block too
        try {
          const code = await (await fetch(old.src)).text();
          s.removeAttribute("src");
          s.textContent = `{\n${code}\n}\n//# sourceURL=${new URL(old.src).pathname}`;
          old.replaceWith(s);
          continue;
        } catch (e) { /* fall through and load it the normal way */ }
      }
      if (old.src) {
        if (s.type === "module") s.src = old.src + (old.src.includes("?") ? "&" : "?") + "v=" + Date.now();   // modules only run once per URL
        await new Promise(res => { s.onload = s.onerror = res; old.replaceWith(s); });
      } else {
        s.textContent = s.type === "module" ? old.textContent : `{\n${old.textContent}\n}`;
        old.replaceWith(s);
      }
    }
  }

  let live;
  function announce(t) { live.textContent = ""; setTimeout(() => { live.textContent = t; }, 50); }

  // ---------------------------------------------------------------- which clicks to take over
  function ours(a, e) {
    if (!a || !a.href || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
    if (a.hasAttribute("download") || (a.target && a.target !== "_self")) return false;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || SKIP.test(u.pathname)) return false;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return false;   // same-page anchors
    return true;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a");
    if (!listening() || !ours(a, e)) return;
    e.preventDefault();
    go(a.href);
  });
  // start fetching on hover/press, so the swap is instant by the time the click lands
  addListener.call(document, "pointerover", e => { const a = e.target.closest && e.target.closest("a"); if (listening() && a && ours(a, { button: 0 })) fetchPage(a.href).catch(() => {}); });
  addListener.call(window, "popstate", e => {
    if (location.pathname + location.search === shown) return;          // only the #hash changed: the page handles that itself
    if (!e.state || !e.state.kscu) {                                    // e.g. a #hash entry a page added before we left it
      if (listening()) go(location.href, { push: false }); else location.reload();
      return;
    }
    go(location.href, { push: false, scroll: e.state.kscuY || 0 });
  });
  history.replaceState(Object.assign({ kscu: 1 }, history.state), "");

  // ---------------------------------------------------------------- lock screen / notification controls
  const ms = "mediaSession" in navigator ? navigator.mediaSession : null;
  const get = k => { try { return (typeof store !== "undefined" ? store.get(k) : JSON.parse(localStorage.getItem(k))) || null; } catch (e) { return null; } };
  const LOGOS = [92, 128, 192, 256, 384, 512].map(n => ({ src: `/kscu-round-${n}.png`, sizes: `${n}x${n}`, type: "image/png" }));
  function session() {
    if (!ms || !listening()) return;
    const t = get("track_data") || {}, s = get("show_data") || {};
    const show = [s.show_title, s.dj_name && `with ${s.dj_name}`].filter(Boolean).join(" ");
    ms.metadata = new MediaMetadata({
      title: t.name || "KSCU 103.3 FM",
      artist: t.artists || show || "Live from Santa Clara",
      album: show ? `${show} · KSCU 103.3 FM` : "KSCU 103.3 FM",
      artwork: t.image ? [{ src: t.image, sizes: "640x640" }, ...LOGOS] : LOGOS,
    });
  }
  function wire() {
    const s = player();
    if (!s || !ms) return;
    s.on("play", () => { ms.playbackState = "playing"; session(); });
    s.on("pause", () => { ms.playbackState = "paused"; });
    s.on("stop", () => { ms.playbackState = "paused"; });
    const press = () => { const b = document.getElementById("play-pause"); if (b) b.click(); };   // same path as the on-page button
    for (const [action, fn] of [["play", () => !listening() && press()], ["pause", () => listening() && press()], ["stop", () => listening() && press()]]) {
      try { ms.setActionHandler(action, fn); } catch (e) {}
    }
    for (const action of ["seekbackward", "seekforward", "previoustrack", "nexttrack"]) { try { ms.setActionHandler(action, null); } catch (e) {} }   // it's live radio
  }

  // ---------------------------------------------------------------- a little ink bar while a page loads
  const css = document.createElement("style");
  css.textContent = `.kscu-loading body::before { content: ""; position: fixed; z-index: 1000; inset: 0 auto auto 0; height: 3px; width: 100%;
    background: #111827; transform-origin: left; animation: kscu-load 1.2s steps(8, end) infinite; }
    @keyframes kscu-load { from { transform: scaleX(.05); } to { transform: scaleX(.9); } }
    @media (prefers-reduced-motion: reduce) { .kscu-loading body::before { animation: none; transform: scaleX(.5); } }`;

  // the rest needs the page and stream.js (deferred), which are both ready by DOMContentLoaded
  addListener.call(document, "DOMContentLoaded", () => {
    // stream.js forces every link into a new tab while playing; that workaround isn't needed any more
    window.openLinksInNewTab = () => {};
    document.head.append(css);
    live = Object.assign(document.createElement("p"), { className: "kscu-sr" });
    live.setAttribute("aria-live", "polite");
    live.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";
    document.body.append(live);
    wire();
    // the header rewrites "now playing" whenever the song changes; follow it
    const np = document.getElementById("playing-song");
    if (np) new MutationObserver(() => setTimeout(session, 0)).observe(np, { childList: true, subtree: true, characterData: true });
  });

  window.kscuNav = { go, listening, get signal() { return page.signal; } };
})();
