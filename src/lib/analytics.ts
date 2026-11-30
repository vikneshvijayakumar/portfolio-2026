/**
 * Google Analytics 4. The tag loads after the page has finished loading so it
 * never competes with the page for bandwidth. Empty id = analytics off.
 */
export const GA_ID = "G-Q6FG671TC9";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let started = false;

function start() {
  if (started || !GA_ID || typeof window === "undefined") return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  // We send page views ourselves (the site routes on the client).
  window.gtag("config", GA_ID, { send_page_view: false });
  const load = () => {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  };
  if (document.readyState === "complete") setTimeout(load, 0);
  else window.addEventListener("load", () => setTimeout(load, 0), { once: true });
}

export function trackPageView(title: string) {
  if (!GA_ID || typeof window === "undefined") return;
  start();
  window.gtag!("event", "page_view", {
    page_title: title,
    page_location: window.location.href,
    page_path: window.location.pathname,
  });
}
