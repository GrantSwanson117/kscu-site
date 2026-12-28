// The homepage tutorial, the homepage's "Previously spun" box, and the (i) button that opens the Live now / Next up
// panel in the header. Everything that depends on which page you're on is in setupPage(), which runs on load and
// again whenever the player swaps in a new page without reloading (the "kscu:page" event), so the header panel always
// matches the page: open on the homepage (unless you closed it), shut everywhere else.
let show_details, show_tracks;
const onHome = () => window.location.pathname == '/';

function resizeFunction() {
    if (!onHome() || !document.getElementById('training')) return;
    if (window.innerWidth < 1077) {
        // Check if #training has class lower-class
        if (!document.getElementById('training').classList.contains("lower-class")) {
            // Move to-move to move-lower
            const target = document.getElementById('to-move');
            document.getElementById('move-lower').appendChild(target)
            document.getElementById('training').classList.add("lower-class")
            document.getElementById('top-recent-and-next-2').classList.add("lower-class")
        }
    } else {
        if (document.getElementById('training').classList.contains("lower-class")) {
            // Move to-move to move-upper
            const target = document.getElementById('to-move');
            document.getElementById('move-upper').appendChild(target)
            document.getElementById('training').classList.remove("lower-class")
            document.getElementById('top-recent-and-next-2').classList.remove("lower-class")
        }
    }
}

// On resize, check to see if the window is large enough to show the details section
window.addEventListener("resize", resizeFunction);

const infoButton = document.querySelector("#info");
const infoSVG = document.querySelector("#info-img");

// the (i) icons: filled while the panel is open
function setInfoIcons(open) {
    const src = open ? "/info-filled.svg" : "/info.svg";
    infoSVG.setAttribute("src", src);
    if (onHome()) {
        document.querySelector("#info-img-2")?.setAttribute("src", src);
        document.querySelector("#tutorial-info-svg")?.setAttribute("src", src);
    }
}

function toggleButton(show) {
    const show_details_body = document.querySelector("#show-details-body");
    if (show) {
        collapseSection(show_details_body);
        setInfoIcons(false);
        store('show_details', false)
        return false
    } else {
        expandSection(show_details_body);
        setInfoIcons(true);
        store('show_details', true)
        return true
    }
}

// This is the important part!
function collapseSection(element) {
    // Closing slides at the same 0.3s pace as opening (the CSS transition on #show-details-body). An open panel's
    // height is "auto", which can't be animated, so pin it to its current pixel height first, make the browser take
    // that in (reading offsetHeight), and only then slide it to 0.
    element.style.height = element.getBoundingClientRect().height + 'px';
    element.offsetHeight;
    element.style.height = '0px';
    element.classList.add('is-tucked');
}

function expandSection(element) {
    // slide open to the height of the inner content, then hand the height back to "auto" so the panel can still grow
    // or shrink with its content. If it gets closed again before the slide finishes, leave it closed.
    // measured from the cards' layout height: while they're tucked up out of view, scrollHeight can read as 0
    element.style.height = Math.max(0, ...[...element.children].map(c => c.offsetHeight)) + 'px';
    element.classList.remove('is-tucked');
    element.addEventListener('transitionend', function done(e) {
        if (e.target !== element || e.propertyName !== 'height') return;
        element.removeEventListener('transitionend', done);
        if (element.style.height !== '0px') element.style.height = null;
    });
}



function readPrefs() {
    try {
        show_tracks = store.get("show_tracks");
        if (show_tracks == null) {
            show_tracks = true      // tracklist on by default
        }
        show_details = store.get("show_details");
        if (show_details == null) {
            show_details = true     // detailed show info on by default
            store('show_details', true)
        }
    } catch {
        show_details = true
        show_tracks = true
    }
}

function setupPage() {
    readPrefs();
    const panel = document.getElementById("show-details-body");
    if (onHome()) {
        resizeFunction();
        panel.style.height = show_details ? null : "0px";
        panel.classList.toggle("is-tucked", !show_details);
        setInfoIcons(show_details);
        if (show_tracks) {
            document.getElementById("training").style.display = "none";
            document.getElementById("top-recent-and-next-2").style.display = "block";
        }

        // Add support for toggling detailed show info using tutorial-show-details button
        document.getElementById('tutorial-show-details').addEventListener('click', () => {
            show_details = toggleButton(show_details);
        });

        // Add support for toggling the button to show and hide show tracks
        // Start fade out animation and once complete, set display to none
        document.getElementById('complete-tutorial').addEventListener('click', () => {
            document.getElementById('training').style.animation = 'fade-out 0.4s';
            setTimeout(() => {
                document.getElementById('training').style.display = 'none';
            }, 400);
            document.getElementById("top-recent-and-next-2").style.display = "block";
            document.getElementById("top-recent-and-next-2").style.animation = "fade-in 0.4s";
            store('show_tracks', true)
        });

        document.getElementById('close-tracks').addEventListener('click', () => {
            document.getElementById('top-recent-and-next-2').style.animation = 'fade-out 0.4s';
            setTimeout(() => {
                document.getElementById('top-recent-and-next-2').style.display = 'none';
            }, 400);
            document.getElementById("training").style.display = "block";
            document.getElementById("training").style.animation = "fade-in 0.4s";
            store('show_tracks', false)
        });

        document.querySelector("#info-2")?.addEventListener("click", () => {
            show_details = toggleButton(show_details);
        });
    } else {
        show_details = false;
        panel.style.height = "0px";
        setInfoIcons(false);
    }
}

infoButton.addEventListener("click", () => {
    show_details = toggleButton(show_details);
});

setupPage();
window.addEventListener("kscu:page", setupPage);
