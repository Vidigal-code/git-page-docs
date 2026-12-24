import type { Metadata } from "next";
import { Suspense } from "react";
import { loadSiteMetadata } from "@/processes/site-metadata";
import { ThemePreloadScript } from "@/entities/docs";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, iconPath } = await loadSiteMetadata();
  return {
    metadataBase: new URL("https://vidigal-code.github.io/git-page-docs/"),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description:
      "Generate, customize and publish multilingual markdown documentation with layout themes.",
    keywords: [
      "docs",
      "markdown",
      "nextjs",
      "github pages",
      "multilingual",
      "theme",
      "seo",
    ],
    openGraph: {
      title: siteName,
      description:
        "Generate, customize and publish multilingual markdown documentation with layout themes.",
      siteName,
      type: "website",
      images: [{ url: iconPath }],
    },
    twitter: {
      card: "summary",
      title: siteName,
      description:
        "Generate, customize and publish multilingual markdown documentation with layout themes.",
      images: [iconPath],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: iconPath,
      shortcut: iconPath,
      apple: iconPath,
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme preload script writes the cached palette onto <html> before
    // hydration, so its inline style legitimately differs from the server HTML.
    // Suppression covers only this element's own attributes, not its children.
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemePreloadScript />
      </head>
      {/* A page carries all of its documents. Without a boundary around it, every part of them that arrives starts the whole page over.
          One inside of the body would put what a long page says apart, to be shown by a script. */}
      <Suspense fallback={null}>
        <body>{children}</body>
      </Suspense>
    </html>
  );
}
