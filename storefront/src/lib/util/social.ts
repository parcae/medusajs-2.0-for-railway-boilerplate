/**
 * The shop's public social profiles. The footer links them, and the homepage
 * JSON-LD lists them as `sameAs`, which is how search engines and AI
 * assistants tie these accounts to this site. One list, so the two never
 * disagree.
 */
export const SOCIAL_PROFILES = [
  {
    network: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/bamboofirst_nl/",
  },
  {
    network: "facebook",
    label: "Facebook",
    url: "https://www.facebook.com/bamboofirstnl/",
  },
] as const
