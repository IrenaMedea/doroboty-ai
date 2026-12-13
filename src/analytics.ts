import posthog from "posthog-js";
const { VITE_POSTHOG_KEY: key, VITE_POSTHOG_HOST: host } = import.meta.env;
const home = () =>
  ["", "#", "#/"].includes(location.hash) && !location.search && location.pathname === "/";
if (
  import.meta.env.PROD &&
  key?.startsWith("phc_") &&
  ["https://eu.i.posthog.com", "https://us.i.posthog.com"].includes(host) &&
  home()
) {
  posthog.init(key, {
    api_host: host,
    autocapture: {
      dom_event_allowlist: ["click"],
      css_selector_allowlist: ["#event-scout-offers"],
    },
    capture_pageview: true,
    capture_pageleave: false,
    disable_session_recording: true,
    disable_surveys: true,
    person_profiles: "never",
    persistence: "memory",
    save_referrer: false,
    mask_all_element_attributes: true,
    before_send(event) {
      if (!event || !home() || !["$pageview", "$autocapture"].includes(event.event)) return null;
      delete event.properties.$referrer;
      return event;
    },
  });
}
