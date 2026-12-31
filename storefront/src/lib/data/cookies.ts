import "server-only"
import { revalidateTag } from "next/cache"
import { cookies } from "next/headers"

/**
 * Per-visitor cache scoping.
 *
 * Next keys its data cache by URL plus request options, so cached entries
 * never collide between visitors even on authenticated calls. Tags are a
 * different axis: they are plain global strings, so a bare
 * revalidateTag("carts") from one shopper throws away every shopper's cached
 * cart at once. Middleware issues each visitor a `_medusa_cache_id` and every
 * tag is suffixed with it, so an invalidation reaches exactly one person.
 *
 * The try/catch covers a read without a request scope, where `cookies()`
 * throws: it degrades to an untagged, uncached read.
 */
export const getCacheTag = async (tag: string): Promise<string> => {
  try {
    const cookiesStore = await cookies()
    const cacheId = cookiesStore.get("_medusa_cache_id")?.value

    if (!cacheId) {
      return ""
    }

    return `${tag}-${cacheId}`
  } catch (error) {
    return ""
  }
}

/**
 * Lifetime in seconds of catalogue data (products, collections, categories).
 * The same minute as the `revalidate` in app/[countryCode]/(main)/layout.tsx.
 */
const CATALOGUE_REVALIDATE = 60

/**
 * Fetch directives for what every visitor sees alike: products, collections,
 * categories and regions.
 *
 * Reads no cookies, and must stay that way. One cookies() call anywhere in a
 * page makes Next render that page for every request. The catalogue used to go
 * through getCacheDirectives below, so the home and product pages were never
 * prerendered: a burst of Facebook crawlers rendered each page dozens of times
 * over, and every render that found the minute expired asked Medusa for the
 * same products again. Medusa then took 4.5 seconds per answer (30 December
 * 2026). Prerendered, a page is rebuilt once a minute at most, however many
 * visitors there are.
 */
export const catalogueCacheDirectives = (tag: string) => ({
  cache: "force-cache" as const,
  next: { tags: [tag], revalidate: CATALOGUE_REVALIDATE },
})

/**
 * Fetch directives for a cacheable read that belongs to one visitor: the cart,
 * the customer, orders and what the checkout offers.
 *
 * Deliberately never force-cache without a tag. An untagged force-cache entry
 * is one revalidateTag can never reach, so a cart or a customer profile would
 * stay pinned to its first value for the life of the deployment.
 *
 * With no tag it returns nothing at all and lets Next decide. An earlier
 * version returned `cache: "no-store"` here, on the reasoning that giving up
 * the cache is safer than an unpurgeable entry. That was right about the
 * intent and wrong in practice: an explicit no-store is a dynamic API, so
 * every route that reads data through this at build time was kicked out of
 * static rendering with DYNAMIC_SERVER_USAGE. Saying nothing gets the same
 * safety without opting the whole storefront out of prerendering.
 *
 * Not for anything an admin edits. The cache key holds the URL but not the
 * tag, so every visitor shares one entry, and force-cache without a lifetime
 * keeps it until the next deploy. Use catalogueCacheDirectives for that.
 */
export const getCacheDirectives = async (
  tag: string
): Promise<{} | { cache: "force-cache"; next: { tags: string[] } }> => {
  const cacheTag = await getCacheTag(tag)

  if (!cacheTag) {
    return {}
  }

  return {
    cache: "force-cache",
    next: { tags: [cacheTag] },
  }
}

/**
 * Invalidates one visitor's entries for a tag.
 *
 * No-ops when the visitor has no cache id, which is exactly the case where
 * getCacheDirectives left the read uncached, so there is nothing to purge.
 */
export const revalidateCacheTag = async (tag: string): Promise<void> => {
  const cacheTag = await getCacheTag(tag)

  if (cacheTag) {
    revalidateTag(cacheTag)
  }
}

export const getAuthHeaders = async (): Promise<{ authorization: string } | {}> => {
  const cookiesStore = await cookies()
  const token = cookiesStore.get("_medusa_jwt")?.value

  if (token) {
    return { authorization: `Bearer ${token}` }
  }

  return {}
}

export const setAuthToken = async (token: string) => {
  const cookiesStore = await cookies()
  cookiesStore.set("_medusa_jwt", token, {
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
  })
}

export const removeAuthToken = async () => {
  const cookiesStore = await cookies()
  cookiesStore.set("_medusa_jwt", "", {
    maxAge: -1,
  })
}

export const getCartId = async () => {
  const cookiesStore = await cookies()
  return cookiesStore.get("_medusa_cart_id")?.value
}

/**
 * `sameSite: "lax"`, not `"strict"`, so a cart handed over from another site
 * opens. An AI assistant builds a cart through the UCP endpoints and gives the
 * shopper a link to /{country}/cart/resume/{id}, which sets this cookie and
 * redirects to the checkout. The shopper clicks that link on chatgpt.com, and
 * the browser treats the whole redirect chain as cross-site, so a strict
 * cookie is withheld from the checkout request and the shopper lands on a 404
 * with an empty cart. Lax is still sent on top-level GET navigations only, so
 * cross-site form posts and subrequests never carry it. Upstream's dtc-starter
 * made the same change.
 */
export const setCartId = async (cartId: string) => {
  const cookiesStore = await cookies()
  cookiesStore.set("_medusa_cart_id", cartId, {
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}

export const removeCartId = async () => {
  const cookiesStore = await cookies()
  cookiesStore.set("_medusa_cart_id", "", { maxAge: -1 })
}
