// Consent-gated analytics (UK PECR / UK GDPR). Nothing loads until the visitor accepts.
const GA_ID = "G-9RF7QDJL8Q"; // the old Manchester site's GA4 property, kept so history carries over
const ADS_ID = ""; // Google Ads ID: add when this site runs ads
const CLARITY_ID = ""; // Clarity project ID: optional
const CONV = { call: "", sticky: "", lead: "" }; // Ads conversion labels: ID/label pairs, add with ADS_ID
const KEY = "pmm-consent";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    clarity?: { (...args: unknown[]): void; q?: unknown[] };
  }
}

let loaded = false;
let leadPending = false;

export function savedConsent(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* private mode: the choice just isn't remembered */
  }
  if (value === "granted") loadTags();
}

function track(label: string) {
  if (!ADS_ID || !label) return;
  window.gtag?.("event", "conversion", { send_to: label, value: 1.0, currency: "GBP" });
}

export function trackCall(sticky: boolean) {
  track(sticky ? CONV.sticky : CONV.call);
}

/** Fire the lead conversion on the thank-you page, now or as soon as tags load. */
export function trackLead() {
  if (loaded) track(CONV.lead);
  else leadPending = true;
}

export function loadTags() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    // gtag needs the real `arguments` object, not an array
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.appendChild(s);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID);
  if (ADS_ID) window.gtag("config", ADS_ID);

  if (CLARITY_ID) loadClarity();
  if (leadPending) {
    leadPending = false;
    track(CONV.lead);
  }
}

function loadClarity() {
  window.clarity =
    window.clarity ||
    function (...args: unknown[]) {
      (window.clarity!.q = window.clarity!.q || []).push(args);
    };
  const c = document.createElement("script");
  c.async = true;
  c.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
  document.head.appendChild(c);
}
