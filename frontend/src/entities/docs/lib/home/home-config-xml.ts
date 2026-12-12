import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { booleanOf, child, childrenOf, numberOf, textsOf, valueOf, withDefined } from "../config/xml-values";

const ROOT_TEXT_KEYS = ["eyebrow", "title", "subtitle", "introduction", "command", "css", "darkCss", "lightCss"] as const;
const ACTION_TEXT_KEYS = ["label", "url", "style", "icon", "css", "darkCss", "lightCss"] as const;
const VIDEO_TEXT_KEYS = ["file", "url", "title", "poster", "captions"] as const;
const FEATURE_TEXT_KEYS = ["title", "description", "icon"] as const;

function actionOf(action: XmlElement): Record<string, unknown> {
  return withDefined({ ...textsOf(action, ACTION_TEXT_KEYS), route: numberOf(valueOf(action, "route")), newTab: booleanOf(valueOf(action, "newTab")) });
}

function videoOf(video: XmlElement | undefined): Record<string, unknown> | undefined {
  return video && withDefined(textsOf(video, VIDEO_TEXT_KEYS));
}

/**
 * The configuration an `.xml` file describes, with the same keys as the `.json`
 * one: every text key is a child element or an attribute, each `<action>` is a
 * call to action, `<video>` is the video and each `<feature>` is a highlight.
 */
export function homeConfigFromXml(root: XmlElement): Record<string, unknown> {
  return withDefined({
    ...textsOf(root, ROOT_TEXT_KEYS),
    motion: booleanOf(valueOf(root, "motion")),
    actions: childrenOf(root, "action").map(actionOf),
    video: videoOf(child(root, "video")),
    features: childrenOf(root, "feature").map((feature) => withDefined(textsOf(feature, FEATURE_TEXT_KEYS))),
  });
}
