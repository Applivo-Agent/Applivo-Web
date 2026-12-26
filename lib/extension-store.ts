/**
 * The extension's Chrome Web Store listing. One place for every page that mentions it.
 * id: empty until the extension is published. "Add to Chrome" then opens the install guide and no page links to the store.
 */
export const EXTENSION_STORE: { id: string } = { id: "" };

export const STORE_URL = EXTENSION_STORE.id && `https://chromewebstore.google.com/detail/${EXTENSION_STORE.id}`;
