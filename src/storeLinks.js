// Where a visitor came from rides along to the stores, so installs can be split by source:
// ?src=x-reply on the link Frozair sends in his X replies, ?src=short on the game shorts.
// - Google Play: the install referrer (utm_source) shows in Play Console's acquisition reports.
// - App Store: ct= names the campaign, but App Store Connect counts it only when pt= (his
//   provider token, from App Store Connect > Analytics > Campaigns) is on the link too.
export const APP_STORE_URL = "https://apps.apple.com/us/app/clipzy-save-and-manage-clips/id6753856526";
export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=xyz.clipzy";

// Empty until the provider token is added: without it ct= is sent but App Store Connect drops it.
export const APP_STORE_PROVIDER_TOKEN = "";

const SRC = /^[a-z0-9][a-z0-9-]{0,31}$/;

/** The page's ?src=, lowercased, or "" when missing or not a plain short name. */
export function sourceFrom(search) {
  const src = (new URLSearchParams(search || "").get("src") || "").trim().toLowerCase();
  return SRC.test(src) ? src : "";
}

/** The two store links, tagged with the source when there is one. */
export function storeLinks(src, providerToken = APP_STORE_PROVIDER_TOKEN) {
  if (!src) return { appStore: APP_STORE_URL, googlePlay: GOOGLE_PLAY_URL };
  const referrer = new URLSearchParams({ utm_source: src, utm_medium: "social", utm_campaign: "clipzy-site" });
  const googlePlay = `${GOOGLE_PLAY_URL}&referrer=${encodeURIComponent(referrer.toString())}`;
  const apple = new URL(APP_STORE_URL);
  if (providerToken) apple.searchParams.set("pt", providerToken);
  apple.searchParams.set("ct", src);
  apple.searchParams.set("mt", "8");
  return { appStore: apple.toString(), googlePlay };
}
