// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GuideVideo } from "@/page-slices/introduction-guide/ui/guide-video";

const TEXT = { title: "The project in 21 seconds", lead: "A narrated tour." };

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined, removeEventListener: () => undefined }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("shows the introduction narrated in the language of the reader, with its poster and captions", () => {
  render(<GuideVideo text={TEXT} language="pt" basePath="/docs" />);

  const video = screen.getByTestId<HTMLVideoElement>("guide-video");
  expect(video.getAttribute("src")).toBe("/docs/videos/introduction-pt.mp4");
  expect(video.getAttribute("poster")).toBe("/docs/videos/introduction-pt.jpg");
  expect(video.getAttribute("aria-label")).toBe(TEXT.title);
  const track = video.querySelector("track");
  expect(track?.getAttribute("src")).toBe("/docs/videos/introduction-pt.vtt");
  expect(track?.getAttribute("srclang")).toBe("pt");
});

it("names the section after its heading and says what the video is", () => {
  render(<GuideVideo text={TEXT} language="en" basePath="" />);

  expect(screen.getByRole("region", { name: TEXT.title })).toBeTruthy();
  expect(screen.getByText(TEXT.lead)).toBeTruthy();
});
