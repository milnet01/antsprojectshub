// Google Analytics 4, behind an explicit opt-in. Progressive enhancement, and the
// only page of ours that talks to a third party.
//
// Nothing here runs until the visitor says yes:
//   no choice yet  → show the consent bar, load nothing
//   "Accept"       → remember it, then load gtag.js and start counting
//   "Decline"      → remember it, load nothing, never ask again (and, after an earlier
//                    Accept, switch GA off for the rest of the page view)
// The choice lives in localStorage (not a cookie — a cookie set to record that you
// refused cookies is the joke that writes itself), so a visitor who has never
// accepted has no Google cookie on their machine at all.
//
// The measurement ID is NOT hard-coded: it rides on this file's own <script> tag as
// data-ga-id, written by lib/templates.mjs from src/projects.json. The site's CSP
// forbids inline <script>, so Google's copy-paste snippet cannot be used as given —
// this file does the same job from a self-hosted file, which 'script-src self' allows.
(function () {
  "use strict";

  var KEY = "aph-analytics-consent"; // "granted" | "denied"
  var self = document.querySelector("script[data-ga-id]");
  var ID = self && self.getAttribute("data-ga-id");
  if (!ID) return;

  // localStorage throws in Safari's private mode rather than returning null, and a
  // dead analytics script must never take the page down with it.
  function remembered() {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  }
  function remember(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (e) {
      /* private mode — the choice holds for this page load only */
    }
  }

  var loaded = false;
  function loadGA() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("js", new Date());
    // Measurement only. Google Signals and ad personalisation are the parts that follow
    // people between sites, and this is a project showcase, not a shop. Both show up in
    // the outgoing hit as npa=1, which is how to check they are still off.
    // No anonymize_ip here on purpose: that is a Universal Analytics setting, GA4 drops
    // IPs by default, and passing it anyway just rides along as a junk custom parameter
    // (ep.anonymize_ip) on every event.
    gtag("config", ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  // ---- The consent bar -----------------------------------------------------
  // Built here rather than emitted by the build: without JavaScript nothing can be
  // tracked, so a static banner would be a question with no consequence. It is
  // inserted right after the skip link so a keyboard or screen-reader user meets it
  // near the top of the page instead of hunting for it at the end.
  var bar = null;
  var granted = false;
  var footerButton = null;
  var reopened = false; // from the footer button, which then gets the focus back

  // The bar's height, for the style sheet: the room kept under the page and under a focused
  // link. Measured, because the buttons wrap differently at every width and text size.
  var root = document.documentElement;
  var sizer = window.ResizeObserver
    ? new ResizeObserver(function () {
        if (bar) root.style.setProperty("--consent-h", bar.offsetHeight + "px");
      })
    : null;

  function hideBar() {
    if (!bar) return;
    if (sizer) sizer.disconnect();
    root.style.removeProperty("--consent-h");
    bar.remove();
    bar = null;
    document.body.classList.remove("has-consent");
    if (reopened && footerButton) footerButton.focus();
    reopened = false;
  }

  function close(choice) {
    remember(choice);
    hideBar();
    // GA cannot be unloaded once its script is in, so a visitor who accepted and then
    // declines from "Cookie settings" is switched off with Google's own per-ID opt-out
    // flag, which gtag checks before every hit. Accepting again clears it.
    granted = choice === "granted";
    window["ga-disable-" + ID] = !granted;
    if (granted) loadGA();
  }

  function button(label, cls, choice) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn " + cls;
    b.textContent = label;
    b.addEventListener("click", function () {
      close(choice);
    });
    return b;
  }

  function showBar(focus) {
    if (focus) reopened = true;
    if (bar) {
      if (focus) bar.focus();
      return;
    }
    bar = document.createElement("section");
    bar.className = "consent";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Cookie choices");
    bar.tabIndex = -1;

    var text = document.createElement("p");
    text.className = "consent__text";
    text.append(
      "This site can use Google Analytics to count visits and see which projects " +
        "people look at. It sets a cookie. Nothing is measured unless you say yes — "
    );
    var more = document.createElement("a");
    more.href = "/privacy/";
    more.textContent = "what gets collected";
    text.append(more, ".");

    var row = document.createElement("div");
    row.className = "consent__row";
    row.append(
      button("Accept", "btn--primary", "granted"),
      button("Decline", "btn--ghost", "denied")
    );

    bar.append(text, row);

    var skip = document.querySelector(".skip-link");
    if (skip && skip.parentNode) skip.after(bar);
    else document.body.prepend(bar);

    // The bar is fixed to the viewport, so without this the last few lines of the page
    // — the footer, and the "Cookie settings" link itself — sit underneath it and
    // cannot be scrolled to. The class adds matching bottom padding for as long as the
    // bar is up.
    document.body.classList.add("has-consent");
    if (sizer) sizer.observe(bar);

    // Only steal focus when the visitor asked for the bar back. On first load it
    // appears unbidden, and yanking the cursor out of the page is hostile.
    if (focus) bar.focus();
  }

  // ---- Footer link to change your mind -------------------------------------
  // Added from here so it never shows up as a dead control on a JS-less page.
  function addFooterLink() {
    var foot = document.querySelector(".site-foot .wrap");
    if (!foot) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "linkish";
    b.textContent = "Cookie settings";
    b.addEventListener("click", function () {
      showBar(true);
    });
    foot.append(document.createTextNode(" · "), b);
    footerButton = b;
  }

  // A choice made in another tab holds here too. An Accept there does not load Google in this
  // tab until its next page; a Decline stops this tab at once.
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY || (e.newValue !== "granted" && e.newValue !== "denied")) return;
    granted = loaded && e.newValue === "granted";
    window["ga-disable-" + ID] = !granted;
    hideBar();
  });

  // ---- Download clicks -----------------------------------------------------
  // The build marks each download button with data-dl-project / data-dl-platform. A
  // click on one becomes a download_click event, so the dashboard can say which pages
  // lead to a download. `granted` is only true while Accept stands, so a visitor who
  // declined, never chose, or changed their mind sends nothing. The buttons open in a new tab, so this page stays
  // alive to send the hit.
  document.addEventListener("click", function (e) {
    if (!granted || !e.target.closest) return;
    var a = e.target.closest("a[data-dl-project]");
    if (!a) return;
    window.gtag("event", "download_click", {
      project: a.getAttribute("data-dl-project"),
      platform: a.getAttribute("data-dl-platform"),
    });
  });

  var choice = remembered();
  if (choice === "granted") {
    granted = true;
    loadGA();
  } else if (choice !== "denied") showBar(false);
  addFooterLink();
})();
