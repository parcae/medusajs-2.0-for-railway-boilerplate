import { NextRequest, NextResponse } from "next/server"

/**
 * Dutch address from postcode and house number, for the checkout. Asks PDOK's
 * Locatieserver, the free public lookup on the national address register
 * (BAG), so there is no key or contract. Runs on the server so the browser
 * never depends on PDOK's CORS headers, and answers 404 when nothing matches
 * so the checkout falls back to typing the street and town.
 */
const PDOK =
  "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free"

export async function GET(request: NextRequest) {
  const postcode = (request.nextUrl.searchParams.get("postcode") ?? "")
    .replace(/\s+/g, "")
    .toUpperCase()
  const number = (request.nextUrl.searchParams.get("number") ?? "").trim()

  if (!/^\d{4}[A-Z]{2}$/.test(postcode) || !/^\d{1,5}$/.test(number)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 })
  }

  const url = new URL(PDOK)
  url.searchParams.append("fq", `postcode:${postcode}`)
  url.searchParams.append("fq", `huisnummer:${number}`)
  url.searchParams.append("fq", "type:adres")
  url.searchParams.set("rows", "1")
  url.searchParams.set("fl", "straatnaam,woonplaatsnaam")

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(4000),
      // An address hardly ever changes; a day of caching spares PDOK.
      next: { revalidate: 86400 },
    })
    if (!res.ok) {
      return NextResponse.json({ error: "unavailable" }, { status: 502 })
    }
    const data = await res.json()
    const doc = data?.response?.docs?.[0]
    if (!doc?.straatnaam || !doc?.woonplaatsnaam) {
      return NextResponse.json({ error: "not_found" }, { status: 404 })
    }
    return NextResponse.json({
      street: doc.straatnaam as string,
      city: doc.woonplaatsnaam as string,
    })
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 502 })
  }
}
