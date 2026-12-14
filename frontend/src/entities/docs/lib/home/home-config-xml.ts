import type { XmlElement } from "@gitpagedocs/tools/config-format";
import { booleanOf, child, childrenOf, numberOf, textsOf, valueOf, withDefined } from "../config/xml-values";

const ROOT_TEXT_KEYS = ["eyebrow", "title", "subtitle", "introduction", "command", "css", "darkCss", "lightCss", "align", "mediaPosition"] as const;
const ACTION_TEXT_KEYS = ["label", "url", "style", "icon", "css", "darkCss", "lightCss"] as const;
const VIDEO_TEXT_KEYS = ["file", "url", "title", "poster", "captions"] as const;
const IMAGE_TEXT_KEYS = ["file", "url", "alt", "caption"] as const;
const FEATURE_TEXT_KEYS = ["title", "description", "icon"] as const;
const SECTION_TEXT_KEYS = ["type", "title", "text", "css", "darkCss", "lightCss"] as const;
const NAVIGATION_TEXT_KEYS = ["alignment", "placement", "display", "iconSize", "css", "darkCss", "lightCss"] as const;
const CARD_TEXT_KEYS = ["title", "description", "icon", "image", "alt", "url"] as const;

type XmlRecord = Record<string, unknown>;

/** What an element says about where it goes: a page as a number, and whether it opens beside the documentation. */
function targetOf(element: XmlElement): XmlRecord {
  return { route: numberOf(valueOf(element, "route")), newTab: booleanOf(valueOf(element, "newTab")) };
}

function actionOf(action: XmlElement): XmlRecord {
  return withDefined({ ...textsOf(action, ACTION_TEXT_KEYS), ...targetOf(action) });
}

function cardOf(card: XmlElement): XmlRecord {
  return withDefined({ ...textsOf(card, CARD_TEXT_KEYS), ...targetOf(card) });
}

/** The keys of `element` that are texts, when the element is there. */
function textsOfChild(element: XmlElement | undefined, keys: readonly string[]): XmlRecord | undefined {
  return element && withDefined(textsOf(element, keys));
}

/** The children of `element` named `name`, each read by `read`; nothing when there is none, so an absent list stays absent. */
function listOf(element: XmlElement, name: string, read: (entry: XmlElement) => XmlRecord): XmlRecord[] | undefined {
  const entries = childrenOf(element, name);
  return entries.length > 0 ? entries.map(read) : undefined;
}

/** An action written as the child of `element` named `name`, when it is there. */
function actionOfChild(element: XmlElement, name: string): XmlRecord | undefined {
  const action = child(element, name);
  return action && actionOf(action);
}

/** `<navigation>`: where it stands and what it shows, with its `<previous>` and `<next>` links. */
function navigationOf(navigation: XmlElement | undefined): XmlRecord | undefined {
  return navigation && withDefined({ ...textsOf(navigation, NAVIGATION_TEXT_KEYS), previous: actionOfChild(navigation, "previous"), next: actionOfChild(navigation, "next") });
}

/** A `<section>`: its `type`, its heading and the `<image>`, `<video>`, `<link>` or `<card>` elements it holds. */
function sectionOf(section: XmlElement): XmlRecord {
  return withDefined({
    ...textsOf(section, SECTION_TEXT_KEYS),
    images: listOf(section, "image", (image) => withDefined(textsOf(image, IMAGE_TEXT_KEYS))),
    video: textsOfChild(child(section, "video"), VIDEO_TEXT_KEYS),
    links: listOf(section, "link", actionOf),
    cards: listOf(section, "card", cardOf),
  });
}

/**
 * The configuration an `.xml` file describes, with the same keys as the `.json`
 * one: every text key is a child element or an attribute, each `<action>` is a
 * call to action, `<video>` is the video, `<image>` the image, each `<feature>`
 * is a highlight, each `<section>` a section and `<navigation>` the navigation.
 */
export function homeConfigFromXml(root: XmlElement): XmlRecord {
  return withDefined({
    ...textsOf(root, ROOT_TEXT_KEYS),
    motion: booleanOf(valueOf(root, "motion")),
    fullHeight: booleanOf(valueOf(root, "fullHeight")),
    actions: childrenOf(root, "action").map(actionOf),
    video: textsOfChild(child(root, "video"), VIDEO_TEXT_KEYS),
    image: textsOfChild(child(root, "image"), IMAGE_TEXT_KEYS),
    features: childrenOf(root, "feature").map((feature) => withDefined(textsOf(feature, FEATURE_TEXT_KEYS))),
    sections: listOf(root, "section", sectionOf),
    navigation: navigationOf(child(root, "navigation")),
  });
}
