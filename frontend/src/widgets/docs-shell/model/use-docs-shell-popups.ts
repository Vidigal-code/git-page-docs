import { useState } from "react";

/**
 * `sidebarOpenByDefault` says how the desktop sidebar is until the reader opens
 * or closes it. A sidebar that floats over the content starts collapsed: the
 * page loads with the nav rail and the full-width content, and expanding never
 * reflows the page. One that stands beside the content may start open.
 */
export function useDocsShellPopups(sidebarOpenByDefault = false) {
  const [menuOpen, setMenuOpen] = useState(false);
  // What the reader chose; nothing until the sidebar is opened or closed.
  const [sidebarChoice, setSidebarChoice] = useState<boolean | null>(null);
  const sidebarOpen = sidebarChoice ?? sidebarOpenByDefault;
  const [versionLinksPopupOpen, setVersionLinksPopupOpen] = useState(false);
  const [infoPopupOpen, setInfoPopupOpen] = useState(false);

  return {
    menuOpen,
    setMenuOpen,
    sidebarOpen,
    setSidebarOpen: setSidebarChoice,
    versionLinksPopupOpen,
    setVersionLinksPopupOpen,
    infoPopupOpen,
    setInfoPopupOpen,
  };
}
