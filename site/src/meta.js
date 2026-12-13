// Per-page <title>, description and canonical link, so shared links and
// search results say what the page is. scripts/prerender.mjs writes the
// same tags into static HTML at build time for the main pages.
import { useEffect } from "react";

const SITE = "FairRound";
import { HOME_TITLE } from "./siteMeta.js";

// fullTitle: use the title as given, without " — FairRound" after it.
export function usePageTitle(title, description, fullTitle = false) {
  useEffect(() => {
    document.title = title ? (fullTitle ? title : `${title} — ${SITE}`) : HOME_TITLE;
    if (description) {
      const tag = document.querySelector('meta[name="description"]');
      if (tag) tag.setAttribute("content", description);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", `https://www.fairround.xyz${window.location.pathname.replace(/\/+$/, "") || "/"}`);
  }, [title, description, fullTitle]);
}
