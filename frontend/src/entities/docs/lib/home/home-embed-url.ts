import { getEmbedUrl } from "../video/embed-url";
import type { HomeEmbedResolver } from "./load-home-document";

/** The players of the platforms speak no language of their own here: the reader's browser chooses it. */
const EMBED_LANGUAGE = "en";

/** The address of the player a platform gives for the address of one of its videos or audios. */
export const resolveHomeEmbedUrl: HomeEmbedResolver = (provider, url) => getEmbedUrl(provider, url, EMBED_LANGUAGE);
