import type { EmbedResolver } from "../types";

/** The id of a video in the addresses YouTube gives: watch, short link, shorts, live and the player itself. */
const YOUTUBE_REGEX = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

export const resolveYoutubeEmbed: EmbedResolver = (url) => {
  const id = YOUTUBE_REGEX.exec(url)?.[1] ?? url;
  return `https://www.youtube.com/embed/${id}`;
};
