/**
 * Cover of the generated documentation: the introduction of the project, its
 * calls to action, its video, its highlights, its sections and its navigation. One cover per language of the site.
 */
import { DEFAULT_PROJECT_LINK, DEFAULT_RENDERING_URL } from "../builders/project-links.mjs";
import { HOME_COVER_SIDE_MARGIN } from "../data/home-cover-side-margin.mjs";
import { HOME_COVER_TEXT as TEXT } from "../data/home-cover-text.mjs";

/** Folder of the published site that holds the introduction video of each language and its captions. */
const VIDEO_FOLDER_URL = `${DEFAULT_RENDERING_URL}videos/`;
/** Page of the documentation the first action opens: the first steps. */
const FIRST_STEPS_ROUTE_ID = 1;
/** Page of the documentation the second action opens: the overview of the project. */
const OVERVIEW_ROUTE_ID = 2;
/** Page of the documentation that explains the cover container. */
const COVER_GUIDE_ROUTE_ID = 48;
const INSTALL_COMMAND = "npx @gitpagedocs/cli";

/** Language of the narration each site language hears; the captions are always in the site language. */
const NARRATION_LANGUAGE = { en: "en", pt: "pt", es: "en" };

/** Name of the introduction video a site language watches, without its extension. */
export function introductionVideoName(siteLanguage) {
  return `introduction-${NARRATION_LANGUAGE[siteLanguage]}`;
}

/** Name of the captions of the introduction in one site language, without its extension. */
export function introductionCaptionsName(siteLanguage) {
  return `introduction-${siteLanguage}`;
}

/** Pages the cards of the first section open, in the order of the cards. */
const START_CARD_ROUTES = [FIRST_STEPS_ROUTE_ID, OVERVIEW_ROUTE_ID, COVER_GUIDE_ROUTE_ID];

/** The sections under the highlights: where to start, as cards, and a picture of the site. */
function buildSections(text, pictureUrl) {
  return [
    { type: "cards", title: text.firstPages.title, text: text.firstPages.text, cards: text.firstPages.cards.map((card, index) => ({ ...card, route: START_CARD_ROUTES[index] })) },
    { type: "images", title: text.screen.title, images: [{ url: pictureUrl, alt: text.screen.alt, caption: text.screen.caption }] },
  ];
}

/** The navigation at the end of the cover: one link forward, to the first steps. */
function buildNavigation(text) {
  return { alignment: "right", placement: "bottom", display: "both", next: { label: text.firstPages.cards[0].title, route: FIRST_STEPS_ROUTE_ID } };
}

function buildConfig(siteLanguage) {
  const text = TEXT[siteLanguage];
  const videoUrl = `${VIDEO_FOLDER_URL}${introductionVideoName(siteLanguage)}`;
  return {
    eyebrow: text.eyebrow,
    title: text.title,
    subtitle: text.subtitle,
    introduction: text.introduction,
    command: INSTALL_COMMAND,
    motion: true,
    sideMargin: HOME_COVER_SIDE_MARGIN,
    actions: [
      { label: text.start, route: FIRST_STEPS_ROUTE_ID, style: "primary", icon: "FiBookOpen" },
      { label: text.overview, route: OVERVIEW_ROUTE_ID, style: "secondary", icon: "FiCompass" },
      { label: text.repository, url: DEFAULT_PROJECT_LINK, style: "secondary", icon: "FiGithub", open: "newTab" },
    ],
    video: { url: `${videoUrl}.mp4`, title: text.video, poster: `${videoUrl}.jpg`, captions: `${VIDEO_FOLDER_URL}${introductionCaptionsName(siteLanguage)}.vtt` },
    features: text.features,
    sections: buildSections(text, `${videoUrl}.jpg`),
    navigation: buildNavigation(text),
  };
}

/** Name of the configuration of the cover, in the `home` folder of each language. */
export const HOME_CONFIG_FILE = "home.json";

/** Title and description of the cover route, in one language of the site. */
export function homeExampleText(siteLanguage) {
  const { routeTitle, routeDescription } = TEXT[siteLanguage];
  return { title: routeTitle, description: routeDescription };
}

/** The cover per language of the site: `{ en: { "home.json": "..." } }`. */
export const HOME_EXAMPLES = Object.fromEntries(
  Object.keys(TEXT).map((siteLanguage) => [siteLanguage, { [HOME_CONFIG_FILE]: `${JSON.stringify(buildConfig(siteLanguage), null, 2)}
` }]),
);
