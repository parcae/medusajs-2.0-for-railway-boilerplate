/**
 * Bamboo cools in summer and insulates in winter, and the shop leads with
 * whichever one the shopper feels right now. April to September is the warm
 * half of the year in the Netherlands and Belgium; October to March the cold
 * half. Pages revalidate every minute, so the copy turns over by itself on the
 * first of April and the first of October.
 */
export type Season = "warm" | "cold"

export const currentSeason = (date = new Date()): Season => {
  const month = Number(
    new Intl.DateTimeFormat("en-GB", {
      month: "numeric",
      timeZone: "Europe/Amsterdam",
    }).format(date)
  )
  return month >= 4 && month <= 9 ? "warm" : "cold"
}

type SeasonalCopy = {
  // Announcement bar, third message.
  announcement: string
  // Short benefit for the benefit bar: title and one line.
  benefitTitle: string
  benefitText: string
  // Product page highlight next to the icon.
  highlight: string
  // Hero: one sentence about temperature.
  heroLine: string
  // "Waarom bamboe" card title.
  whyTitle: string
}

const COPY: Record<Season, SeasonalCopy> = {
  warm: {
    announcement: "Verkoelend op warme dagen: bamboe voert warmte af",
    benefitTitle: "Verkoelend",
    benefitText: "Voert warmte en vocht af",
    highlight: "Verkoelend: voert warmte en vocht sneller af dan katoen",
    heroLine: "verkoelend op warme dagen",
    whyTitle: "Koel in de zomer, warm in de winter",
  },
  cold: {
    announcement: "Warm en zacht: bamboe isoleert op koude dagen",
    benefitTitle: "Isolerend",
    benefitText: "Houdt warmte vast",
    highlight: "Isolerend: houdt een warme luchtlaag vast, ideaal onder een trui",
    heroLine: "isolerend op koude dagen",
    whyTitle: "Warm in de winter, koel in de zomer",
  },
}

export const seasonalCopy = (season = currentSeason()) => COPY[season]
