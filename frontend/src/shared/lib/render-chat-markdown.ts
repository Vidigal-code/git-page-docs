import { fromHtml } from 'hast-util-from-html';
import { defaultSchema, sanitize, type Schema } from 'hast-util-sanitize';
import { toHtml } from 'hast-util-to-html';
import { Marked } from 'marked';

/**
 * Images and form fields are left out on top of the default rules: the address
 * of an image can carry the conversation to another server without a click.
 */
const chatSchema: Schema = {
    ...defaultSchema,
    tagNames: defaultSchema.tagNames?.filter((tag) => !['img', 'picture', 'source', 'input'].includes(tag)),
};

const parser = new Marked({ gfm: true, async: false });

/** HTML of a chat message. Its text comes from a model that read pages of third parties, so it is never trusted. */
export function renderChatMarkdown(markdown: string): string {
    const html = parser.parse(markdown, { async: false });
    return toHtml(sanitize(fromHtml(html, { fragment: true }), chatSchema));
}
