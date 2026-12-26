/**
 * The collection the shirts live in. The homepage shows only its products.
 *
 * It holds everything the shop sells, so its own page would be a second copy
 * of /store, and the two would compete in Google. next.config.js redirects it
 * to /store (that file cannot import this one, so the handle is repeated
 * there), and the sitemap and llms.txt leave it out. Undo all of that once the
 * shop sells something outside this collection.
 */
export const SHIRTS_COLLECTION = "t-shirts"
