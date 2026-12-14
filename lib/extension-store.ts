/**
 * The extension's Chrome Web Store listing. One place for every page that mentions it.
 * id: empty until the extension is published. The landing page then says "Coming soon" and no page links to the store.
 * rating: the average shown on the store listing. Keep it 0 until there are real reviews, and copy the store's number exactly.
 */
export const EXTENSION_STORE: { id: string; rating: number } = { id: "", rating: 0 };

export const STORE_URL = EXTENSION_STORE.id && `https://chromewebstore.google.com/detail/${EXTENSION_STORE.id}`;
