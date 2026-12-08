// The site-wide notice strip above the header (components/site/NoticeBanner).
// Change NOTICE_ID for a new message so people who closed the old one see it.
export const NOTICE_ID = "new-ui-2026-12";
/** localStorage key the banner's close button sets. */
export const NOTICE_KEY = "dormscape-notice";

/** Runs in <head> before first paint, so a closed banner never flashes on later visits. */
export const NOTICE_SCRIPT = `(function(){try{if(localStorage.getItem("${NOTICE_KEY}")==="${NOTICE_ID}")document.documentElement.setAttribute("data-notice","off")}catch(e){}})()`;
