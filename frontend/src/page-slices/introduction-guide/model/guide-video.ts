/** Folder of the site that holds the narrated introduction. */
const VIDEO_FOLDER = "/videos";
const VIDEO_NAME = "introduction";
const DEFAULT_LANGUAGE = "en";
/** Narration each language hears; the captions are in the language itself. */
const NARRATION_BY_LANGUAGE: Readonly<Record<string, string>> = { en: "en", pt: "pt", es: "en" };

export interface GuideVideoFiles {
  /** Language of the captions. */
  language: string;
  src: string;
  poster: string;
  captions: string;
}

/** The files of the introduction for a reader of `language`, under the base path of the site. */
export function resolveGuideVideo(basePath: string, language: string): GuideVideoFiles {
  const captioned = language in NARRATION_BY_LANGUAGE ? language : DEFAULT_LANGUAGE;
  const folder = `${basePath}${VIDEO_FOLDER}/${VIDEO_NAME}`;
  const narrated = `${folder}-${NARRATION_BY_LANGUAGE[captioned]}`;
  return { language: captioned, src: `${narrated}.mp4`, poster: `${narrated}.jpg`, captions: `${folder}-${captioned}.vtt` };
}
