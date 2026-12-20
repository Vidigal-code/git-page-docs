import { UsageError } from "../../errors";
import { htmlToText } from "./html-text";
import { sourceRequest } from "./request";
import { MAX_SOURCE_FILE_BYTES, type SourceFile } from "./source-file";

const HTML_TYPE = "html";
/** Content types that are text although they do not say so. */
const TEXT_TYPES = /(?:^text\/)|json|xml|javascript|yaml|markdown/;

/** A page of the web as a source: fetched once, kept as the text a person would read on it. */
export async function webSource(address: string, fetcher: typeof fetch): Promise<SourceFile> {
  const response = await fetcher(address, sourceRequest());
  if (!response.ok) throw new UsageError(`${address} answered ${response.status}: it cannot be read as a source.`);
  const type = (response.headers.get("content-type") ?? "").toLowerCase();
  if (!TEXT_TYPES.test(type)) throw new UsageError(`${address} is not text (${type || "unknown type"}): it cannot be read as a source.`);
  const body = await response.text();
  const text = (type.includes(HTML_TYPE) ? htmlToText(body) : body).slice(0, MAX_SOURCE_FILE_BYTES);
  return { name: address, size: text.length, read: () => Promise.resolve(text) };
}
